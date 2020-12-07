import { BFChainGodEyesMongoModel } from '../../typings/model'
import { BFChainGodEyes } from '../../typings/types'
import { TASK_STATUS, TASK_TYPE } from '../../common'
import { NodeManageApi } from '../remote/nodeManageApi'
import { GensisBlockInfoDB } from '../../db/gensisBlockInfoDB'
import { coreHelper } from '../coreFactory'
import { taskEventEmitter } from './taskEvent'
import * as schedule from 'node-schedule'
import { logger } from '../../logger'
import { NodeDB } from '../../db/nodeDB'
import { ScheduledTaskRecordDB } from '../../db/scheduledTaskRecordDB'

export abstract class Task<T extends BFChainGodEyes.TaskTypeKey = any> {
    constructor(
        public task: BFChainGodEyes.ScheduledTask<T>,
        protected __nodeManageApi: NodeManageApi,
        protected __gensisBlockInfoDB: GensisBlockInfoDB,
        protected __nodeDB: NodeDB,
        protected __scheduledTaskRecordDB: ScheduledTaskRecordDB
    ) {}

    protected _timer: schedule.Job | undefined
    protected _setTimeouter: NodeJS.Timeout | undefined

    protected _retryTime: number = 0

    resetRetryTime() {
        this._retryTime = 0
    }

    get status() {
        return this.task.status
    }

    async save() {
        const newInfo = {
            groupId: this.groupId,
            result: this.result,
            nodeId: this.nodeId,
            nodeName: this.task.nodeName,
            nodeHostname: this.task.nodeHostname,
            status: this.status,
        }
        const info = await this.__scheduledTaskRecordDB.model.findOneAndUpdate({ groupId: this.groupId, nodeId: this.nodeId }, newInfo, {
            upsert: true,
            new: true,
        })
        this.id = info._id
    }

    set status(value: TASK_STATUS) {
        this.task.status = value
        if (value === TASK_STATUS.FINISH) {
            taskEventEmitter.emit('removeTask', this.groupId, this.id)
        }
    }

    get nodeId() {
        return this.task.nodeId
    }

    get type() {
        return this.task.type
    }

    get gensisBlockSignature() {
        return this.task.gensisBlockSignature
    }

    get name() {
        return this.task.name
    }

    set name(value: string) {
        this.task.name = value
    }

    set id(value: string) {
        this.task._id = value
    }

    get id() {
        return this.task._id
    }

    get groupId() {
        return this.task.groupId
    }

    get execOn() {
        return this.task.execOn
    }

    set execOn(value: { time: Date; height: number }) {
        this.task.execOn = value
    }

    get result() {
        return this.task.result
    }

    set result(value: any) {
        this.task.result = value
    }

    get args() {
        return this.task.args
    }

    set args(value: BFChainGodEyes.ScheduledTask<T>['args']) {
        this.task.args = value
    }

    // /**
    //  * 取消计时器,没有db操作
    //  */
    // async cancel() {
    //     this.status = TASK_STATUS.FINISH
    //     if (this._timer) this._timer.cancel()
    // }

    async stop() {
        if (this.status === TASK_STATUS.NOT_EXECUTED) {
            if (this._timer) this._timer.cancel()
            if (this._setTimeouter) clearTimeout(this._setTimeouter)
            this.status = TASK_STATUS.FINISH
            // await this.save()
        }
    }

    restart() {
        if (this.status === TASK_STATUS.NOT_EXECUTED) {
            if (this._timer) this._timer.cancel()
            if (this._setTimeouter) clearTimeout(this._setTimeouter)
            this.start()
        }
    }

    /**
     * 开始计时,不代表真正执行任务
     */
    async start() {
        const now = new Date()
        logger.debug(`task start:${this.id}`)
        try {
            const nodeInfo = await this.__nodeDB.model.findOne(
                { _id: this.nodeId },
                {
                    _id: 0,
                    hostname: 1,
                    port: 1,
                    password: 1,
                }
            )
            if (!nodeInfo) throw new Error(`node not exist:${this.nodeId}`)
            const { hostname, port, password } = nodeInfo
            const genesisBlock = await this.__gensisBlockInfoDB.getGensisBlockBySignature(this.gensisBlockSignature)
            const bfchainCore = coreHelper.getBfchainCore(genesisBlock as any)
            const curNodeHeight = await this.__nodeManageApi.getHeight(hostname, port, password, this.gensisBlockSignature)
            if (now >= this.execOn.time) {
                //如果时间已经达标
                const curRoundHeight = curNodeHeight - bfchainCore.blockHelper.calcRoundStartHeightByHeight(curNodeHeight) + 1
                if (
                    this.execOn.height === 0 || //等于0 原地满足
                    (this.execOn.height > 0 && curRoundHeight <= this.execOn.height) ||
                    (this.execOn.height < 0 && curRoundHeight - bfchainCore.config.blockPerRound >= this.execOn.height)
                ) {
                    //高度也达标
                    await this._exec()
                } else {
                    this._retryTime++
                    if (this._retryTime >= bfchainCore.config.blockPerRound) throw new Error('over retry time')
                    //高度未达标,1个打块间隔后再尝试
                    this._setTimeouter = setTimeout(this.start.bind(this), bfchainCore.config.forgeInterval * 1000)
                }
            } else {
                //时间未达标,启动计时器
                this._timer = schedule.scheduleJob(this.execOn.time, this.start.bind(this))
            }
        } catch (e) {
            this.status = TASK_STATUS.FINISH
            this.result = {
                success: false,
                message: e.message || e.code || e,
            }
            await this.save()
        }
    }

    protected abstract _childExec(): Promise<any>

    /**
     * 做一些通用的执行操作
     */
    protected async _exec() {
        if (this.status === TASK_STATUS.FINISH) return
        await this._childExec()
    }
}
