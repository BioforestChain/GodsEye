import { BFChainGodEyes } from '../../typings/types'
import { ScheduledTaskDB } from '../../db/scheduledTaskDB'
import { Injectable } from '@bfchain/util'
import { TASK_STATUS, TASK_EXEC_ON_TYPE, TASK_TYPE } from '../../common'

export abstract class Task<T extends BFChainGodEyes.TaskTypeKey = any> {
    constructor(public task: BFChainGodEyes.ScheduledTask<T>) {}

    timer: NodeJS.Timeout | undefined

    get status() {
        return this.task.status
    }

    set status(value: TASK_STATUS) {
        this.task.status = value
    }

    get execOnType() {
        return this.task.execOnType
    }

    set execOnType(value: TASK_EXEC_ON_TYPE) {
        this.task.execOnType = value
    }

    get execOn() {
        return this.task.execOn
    }

    set execOn(value: number) {
        this.task.execOn = value
    }

    get args() {
        return this.task.args
    }

    set args(value: BFChainGodEyes.ScheduledTask<T>['args']) {
        this.task.args = value
    }

    pause() {
        if (this.status === TASK_STATUS.NOT_EXECUTED) {
            if (this.timer) clearTimeout(this.timer)
            this.status = TASK_STATUS.PAUSE
        }
    }

    /**
     * 开始计时,不代表真正执行任务
     */
    async start() {
        let delay = 0
        const { hostname, port, password, data, gensisBlockSignature } = this.args
        if (this.execOnType === TASK_EXEC_ON_TYPE.TIME) delay = Date.now() - this.execOn
        else if (this.execOnType === TASK_EXEC_ON_TYPE.HEIGHT) {
            //获取节点高度,然后对比条件高度
            //如果条件高度<节点高度,则任务状态改为结束,结果是{success:false}
            //否则 计算出delay,然后this.timer=setTimeout(func,delay)
            //func内容是对比高度,如果等于条件高度,则执行setNodeConfig,否则再等半个打块周期,循环
            //
            await this.exec()
        }
    }

    abstract exec(): Promise<any>
}

// @Injectable()
// export abstract class TaskManager {
//     constructor(private __scheduledTaskDB: ScheduledTaskDB) {}

//     abstract getAllUndoneTaskFromDb(): Task[]

//     async getTasksByGroupId(groupId: string) {
//         return await this.__scheduledTaskDB.model.find({ groupId }).lean()
//     }
// }
