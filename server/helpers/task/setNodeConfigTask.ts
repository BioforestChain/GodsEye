import { Task } from './task-base'
import { BFChainGodEyesMongoModel } from '../../typings/model'
import { TASK_TYPE, CHAIN_API_PATH, SYSTEMVERIFYTYPE, TASK_STATUS } from '../../common'
import { NodeManageApi } from '../remote/nodeManageApi'
import { GensisBlockInfoDB } from '../../db/gensisBlockInfoDB'
import { NodeDB } from '../../db/nodeDB'
import { BFChainGodEyes } from '../../typings/types'
import { ScheduledTaskRecordDB } from '../../db/scheduledTaskRecordDB'

export class SetNodeConfigTask extends Task<'SET_NODE_CONFIG'> {
    constructor(
        public task: BFChainGodEyes.ScheduledTask<'SET_NODE_CONFIG'>,
        protected __nodeManageApi: NodeManageApi,
        protected __gensisBlockInfoDB: GensisBlockInfoDB,
        protected __nodeDB: NodeDB,
        protected __scheduledTaskRecordDB: ScheduledTaskRecordDB
    ) {
        super(task, __nodeManageApi, __gensisBlockInfoDB, __nodeDB, __scheduledTaskRecordDB)
    }

    /**
     * 真正执行任务
     */
    protected async _childExec() {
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
        this.status = TASK_STATUS.IN_EXECUTION
        await this.save()
        const res = await this.__nodeManageApi.request(
            hostname,
            port,
            {
                verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                verifyKey: password,
                config: this.args,
            },
            CHAIN_API_PATH.SET_SYSTEM_CONFIG,
            this.gensisBlockSignature
        )
        this.status = TASK_STATUS.FINISH
        this.result = {
            success: res.success,
            message: res.message,
        }
        await this.save()
    }
}
