import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
import { BFChainGodEyesMongoModel } from '../typings/model'
import { TASK_STATUS } from '../common'

@Injectable()
export class ScheduledTaskDB extends Database<BFChainGodEyesMongoModel.ScheduledTaskMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modScheduledTask, 'ScheduledTaskDB')
    }

    /**
     * 该组任务是否已有执行结束的
     * @param groupId
     */
    async haveTaskFinishedInGroup(groupId: string) {
        const info = await this.model.findOne({ groupId, status: { $in: [TASK_STATUS.FINISH, TASK_STATUS.IN_EXECUTION] } })
        return !!info
    }
}
