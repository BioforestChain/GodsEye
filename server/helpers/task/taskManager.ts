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
import { BFChainGodEyes } from '../../typings/types'
import { ScheduledTaskRecordDB } from '../../db/scheduledTaskRecordDB'

@Injectable({ singleton: true })
export class TaskManager {
    constructor(
        private __scheduledTaskDB: ScheduledTaskDB,
        private __scheduledTaskRecordDB: ScheduledTaskRecordDB,
        private __nodeManageApi: NodeManageApi,
        private __gensisBlockInfoDB: GensisBlockInfoDB,
        private __nodeDB: NodeDB
    ) {}

    async init() {
        taskEventEmitter.on('removeTask', async (groupId, taskId) => {
            await this.__removeByGroupIdAndTaskId(groupId, taskId)
        })
        taskEventEmitter.on('addTask', async (task) => {
            this.__addTask(task)
        })

        const list = await this.__scheduledTaskRecordDB.model.find({ status: { $ne: TASK_STATUS.FINISH } })
        if (list) {
            for (const taskInfo of list) {
                const { nodeName, nodeHostname, nodeId, _id } = taskInfo
                await this.creatTask({ _id, nodeId, nodeName, nodeHostname }, taskInfo.groupId, false)
            }
        }
    }

    private __taskTempleMap: Map<string, BFChainGodEyes.ScheduledTaskTemple> = new Map()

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
        //回收map
        if (!group || !group.size) {
            this.taskMap.delete(groupId)
            this.__taskTempleMap.delete(groupId)
        }
    }

    private __addTask(task: Task) {
        if (!this.taskMap.get(task.groupId)) this.taskMap.set(task.groupId, new Map())
        this.taskMap.get(task.groupId)!.set(task.id, task)
    }

    async creatTaskTemple(taskTempleInfo: {
        name: string
        execOn: {
            time: Date
            height: number
        }
        args: object
        type: TASK_TYPE
        gensisBlockSignature: string
        groupId: string
    }) {
        const newTemple = new this.__scheduledTaskDB.model(taskTempleInfo)
        await newTemple.save()
    }

    /**
     * 创建任务,可手动传入groupId
     * @param taskInsertInfo
     * @param groupId
     */
    async creatTask(
        taskInsertInfo: { _id?: string; nodeId: string; nodeName: string | undefined; nodeHostname: string },
        groupId: string,
        isSave: boolean = true
    ) {
        let taskTemple = this.__taskTempleMap.get(groupId)
        if (!taskTemple) {
            taskTemple = await this.__scheduledTaskDB.model.findOne({ groupId })
            if (!taskTemple) throw new CustomError(RESPONSE_CODE.TASK_TEMPLE_NOT_EXIST)
        }
        this.__taskTempleMap.set(groupId, taskTemple)
        const { name, execOn, args, type, gensisBlockSignature } = taskTemple
        const { nodeId, nodeName, nodeHostname, _id } = taskInsertInfo
        const taskList = []
        const taskModel: BFChainGodEyes.ScheduledTask = {
            _id,
            nodeId,
            gensisBlockSignature,
            name,
            groupId,
            args,
            type,
            nodeName,
            nodeHostname,
            status: TASK_STATUS.NOT_EXECUTED,
            execOn,
        }
        let task: Task
        switch (type) {
            case TASK_TYPE.SET_NODE_CONFIG: {
                task = new SetNodeConfigTask(taskModel, this.__nodeManageApi, this.__gensisBlockInfoDB, this.__nodeDB, this.__scheduledTaskRecordDB)
                break
            }
            default: {
                throw new Error('task type wrong')
            }
        }
        taskList.push(task)
        if (isSave) await task.save()
        taskEventEmitter.emit('addTask', task)
        task.start()
    }

    /**
     * 根据是否已有任务完成来判断删除或停止该组任务
     * @param groupId
     */
    async deleteOrStopByGroupId(groupId: string) {
        //如果有已完成的任务,则stop,否则删除
        if (await this.__scheduledTaskRecordDB.haveTaskFinishedInGroup(groupId)) await this.stopByGroupId(groupId)
        else await this.deleteByGroupId(groupId)
    }

    /**
     * 删除一组任务
     * @param groupId
     */
    async deleteByGroupId(groupId: string) {
        const taskGroup = this.taskMap.get(groupId)
        if (taskGroup && taskGroup.size) {
            for (const task of taskGroup.values()) {
                task.stop()
            }
            await this.__scheduledTaskRecordDB.model.deleteMany({ groupId })
            await this.__scheduledTaskDB.model.deleteOne({ groupId })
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
        }
    ) {
        const taskGroup = this.taskMap.get(groupId)
        if (!taskGroup || !taskGroup.size) return
        //时间是否改动,如果改动需大于当前时间
        const oldTaskTemple = (await this.__scheduledTaskDB.model.findOne({ groupId }, { execOn: 1, _id: 0 }).lean()) as any
        if (!oldTaskTemple) throw new CustomError(RESPONSE_CODE.TASK_TEMPLE_NOT_EXIST)
        if (changeData.execOn.time !== oldTaskTemple.execOn.time && changeData.execOn.time < new Date())
            throw new CustomError(RESPONSE_CODE.COMMON_REQUEST_ARGS_UNQUALIFIED, 'time should be later than now')
        if (await this.__scheduledTaskRecordDB.haveTaskFinishedInGroup(groupId)) throw new CustomError(RESPONSE_CODE.HAVE_TASK_DONE)
        for (const task of taskGroup.values()) {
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
        await this.__scheduledTaskDB.model.updateOne({ groupId }, { $set: { name: changeData.name, args: changeData.args, execOn: changeData.execOn } })
        if (changeData.insertNodeIds.length) {
            //增加任务
            const taksInfo = await this.__scheduledTaskRecordDB.model
                .findOne({ groupId, nodeId: { $in: changeData.insertNodeIds } }, { groupId: 1, _id: 0 })
                .lean()
            if (taksInfo) throw new CustomError(RESPONSE_CODE.NODE_ALREADY_HAVE_THIS_TASK)
            const nodeList = await this.__nodeDB.model.find({ _id: { $in: changeData.insertNodeIds } }, { _id: 1, hostname: 1, name: 1 }).lean()
            for (const node of nodeList) {
                await this.creatTask(
                    {
                        nodeName: node.name,
                        nodeHostname: node.hostname,
                        nodeId: node._id,
                    },
                    groupId
                )
            }
        }
        if (changeData.removeNodeIds.length) {
            //删除任务
            await this.__scheduledTaskRecordDB.model.deleteMany({ groupId, nodeId: { $in: changeData.removeNodeIds } }).lean()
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
            await this.__scheduledTaskRecordDB.model.updateMany({ groupId, status: TASK_STATUS.NOT_EXECUTED }, { $set: { status: TASK_STATUS.FINISH } })
        }
    }
}
