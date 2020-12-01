import { Injectable } from '@bfchain/util'
import { Task } from './task-base'
import { ScheduledTaskDB } from '../../db/scheduledTaskDB'
import { CustomError } from '../moduleError/customError'
import { RESPONSE_CODE, TASK_STATUS, TASK_TYPE } from '../../common'
import { taskEventEmitter } from './taskEvent'
import { NodeManageApi } from '../remote/nodeManageApi'
import { GensisBlockInfoDB } from '../../db/gensisBlockInfoDB'
import { SetNodeConfigTask } from './setNodeConfigTask'
import { NodeDB } from '../../db/nodeDB'
import { baseUtil } from '../utils/baseUtil'

@Injectable({ singleton: true })
export class TaskManager {
    constructor(
        private __scheduledTaskDB: ScheduledTaskDB,
        private __nodeManageApi: NodeManageApi,
        private __gensisBlockInfoDB: GensisBlockInfoDB,
        private __nodeDB: NodeDB
    ) {
        taskEventEmitter.on('removeTask', async (groupId, taskId) => {
            await this.__removeByGroupIdAndTaskId(groupId, taskId)
        })
        taskEventEmitter.on('addTask', async (task) => {
            this.__addTask(task)
        })
    }

    async init() {
        const list = await this.__scheduledTaskDB.model.find({ status: { $ne: TASK_STATUS.FINISH } })
        if (list) {
            for (const taskInfo of list) {
                if (taskInfo.type === TASK_TYPE.SET_NODE_CONFIG) {
                    const task = new SetNodeConfigTask(taskInfo, this.__nodeManageApi, this.__gensisBlockInfoDB, this.__nodeDB)
                    taskEventEmitter.emit('addTask', task)
                    task.start()
                }
            }
        }
    }

    /**
     * <groupId:<taskId:task>>
     */
    private __taskMap: Map<string, Map<string, Task>> = new Map()

    get taskMap() {
        return this.__taskMap
    }

    // private __delTaskGroup(groupId: string) {
    //     this.taskMap.delete(groupId)
    // }

    private async __removeByGroupIdAndTaskId(groupId: string, taskId: string) {
        const group = this.taskMap.get(groupId)
        if (group) group.delete(taskId)
        if (!group || !group.size) this.taskMap.delete(groupId)
    }

    private __addTask(task: Task) {
        if (!this.taskMap.get(task.groupId)) this.taskMap.set(task.groupId, new Map())
        this.taskMap.get(task.groupId)!.set(task.id, task)
    }

    /**
     * 创建任务,可手动传入groupId
     * @param taskInsertInfo
     */
    async creatTask(taskInsertInfo: {
        name: string
        execOn: {
            time: Date
            height: number
        }
        args: object
        type: TASK_TYPE
        nodeId: string
        gensisBlockSignature: string
        groupId?: string
    }) {
        let { name, execOn, args, type, groupId } = taskInsertInfo
        groupId = groupId || baseUtil.uuidv1()
        const taskList = []
        const taskModel = new this.__scheduledTaskDB.model({
            name,
            groupId,
            args,
            type,
            status: TASK_STATUS.NOT_EXECUTED,
            execOn,
        })
        let task: Task
        switch (type) {
            case TASK_TYPE.SET_NODE_CONFIG: {
                task = new SetNodeConfigTask(taskModel, this.__nodeManageApi, this.__gensisBlockInfoDB, this.__nodeDB)
                break
            }
            default: {
                throw new Error('task type wrong')
            }
        }
        taskList.push(task)
        await task.save()
        taskEventEmitter.emit('addTask', task)
        task.start()
    }

    /**
     * 根据是否已有任务完成来判断删除或停止该组任务
     * @param groupId
     */
    async deleteOrStopByGroupId(groupId: string) {
        //如果有已完成的任务,则stop,否则删除
        if (await this.__scheduledTaskDB.haveTaskFinishedInGroup(groupId)) await this.stopByGroupId(groupId)
        else await this.deleteByGroupId(groupId)
    }

    /**
     * 删除一组任务
     * @param groupId
     */
    async deleteByGroupId(groupId: string) {
        // if (await this.__scheduledTaskDB.haveTaskFinishedInGroup(groupId)) throw new CustomError(RESPONSE_CODE.HAVE_TASK_FINISHED)
        const taskGroup = this.taskMap.get(groupId)
        if (taskGroup && taskGroup.size) {
            for (const task of taskGroup.values()) {
                task.stop()
            }
            await this.__scheduledTaskDB.model.deleteMany({ groupId })
        }
    }

    /**
     * 编辑任务
     * @param groupId
     * @param changeData
     */
    async setTaskByGroupId(
        groupId: string,
        changeData: {
            name: string
            args: object
            insertNodeIds: string[]
            removeNodeIds: string[]
            execOn: { time: Date; height: number }
        },
        gensisBlockSignature: string
    ) {
        let type: any
        const taskGroup = this.taskMap.get(groupId)
        if (!taskGroup || !taskGroup.size) return
        for (const task of taskGroup.values()) {
            type = task.type
            //在移除名单里的没必要启动了
            if (changeData.removeNodeIds.length && changeData.removeNodeIds.includes(task.nodeId)) {
                task.stop()
            } else {
                task.name = changeData.name
                task.args = changeData.args
                task.execOn = changeData.execOn
                //执行条件变动了,需要重启任务和重置重试次数
                task.restart()
                task.resetRetryTime()
            }
        }
        await this.__scheduledTaskDB.model.updateMany({ groupId }, { $set: { name: changeData.name, args: changeData.args, execOn: changeData.execOn } })
        if (changeData.insertNodeIds.length) {
            //增加任务
            const taksInfo = this.__scheduledTaskDB.model.findOne({ groupId, nodeId: { $in: changeData.insertNodeIds } }, { groupId: 1, _id: 0 }).lean()
            if (taksInfo) throw new CustomError(RESPONSE_CODE.NODE_ALREADY_HAVE_THIS_TASK)
            const nodeList = await this.__nodeDB.model.find({ _id: { $in: changeData.insertNodeIds } }, { _id: 1 }).lean()
            for (const node of nodeList) {
                const { _id } = node
                await this.creatTask({
                    name,
                    args: changeData.args,
                    nodeId: _id,
                    gensisBlockSignature,
                    execOn: changeData.execOn,
                    type,
                    groupId,
                })
            }
        }
        if (changeData.removeNodeIds.length) {
            //删除任务
            await this.__scheduledTaskDB.model.remove({ groupId, nodeId: { $in: changeData.removeNodeIds } }).lean()
        }
    }

    /**
     * 终止一组任务
     * @param groupId
     */
    async stopByGroupId(groupId: string) {
        const taskGroup = this.taskMap.get(groupId)
        if (taskGroup && taskGroup.size) {
            for (const task of taskGroup.values()) {
                if (task.status === TASK_STATUS.NOT_EXECUTED) task.stop()
            }
            await this.__scheduledTaskDB.model.updateMany({ groupId, status: TASK_STATUS.NOT_EXECUTED }, { $set: { status: TASK_STATUS.FINISH } })
        }
    }
}
