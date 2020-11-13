import { Task } from './task-base'
import { BFChainGodEyes } from '../../typings/types'
import { TASK_EXEC_ON_TYPE, TASK_TYPE } from '../../common'

export class SetNodeConfigTask extends Task<'SET_NODE_CONFIG'> {
    constructor(public task: BFChainGodEyes.ScheduledTask<'SET_NODE_CONFIG'>) {
        super(task)
    }

    /**
     * 真正执行任务
     */
    async exec() {}
}
