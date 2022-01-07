import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
// import { BFChainGodEyesMongoModel } from '../typings/model'
import { TASK_STATUS, TASK_GROUP_STATUS } from '../common'

@Injectable()
export class ScheduledTaskRecordDB extends Database<BFChainGodEyesMongoModel.ScheduledTaskRecordMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modScheduledTaskRecord, 'ScheduledTaskRecordDB')
    }

    /**
     * 该组任务是否已有执行结束的
     * @param groupId
     */
    async haveTaskFinishedInGroup(groupId: string) {
        const info = await this.model.findOne({ groupId, status: { $in: [TASK_STATUS.FINISH, TASK_STATUS.IN_EXECUTION] } })
        return !!info
    }

    /**
     * 获取完成数量和总数量
     * @param groupId
     */
    async getGroupStatusByGroupId(groupId: string) {
        let status = TASK_GROUP_STATUS.RUNNING
        const finishCount = await this.model.countDocuments({ groupId, status: TASK_STATUS.FINISH, result: { $ne: null } })
        const totalCount = await this.model.countDocuments({ groupId })
        if (finishCount === totalCount) {
            status = TASK_GROUP_STATUS.COMPLETE
        } else if (await this.model.findOne({ groupId, status: TASK_STATUS.FINISH, result: null })) {
            status = TASK_GROUP_STATUS.STOP
        }
        return { finishCount, totalCount, status }
    }

    /**
     * 获取执行某任务的节点ids
     * @param groupId
     */
    async getNodeIdsByGroupId(groupId: string) {
        const results = []
        const records = await this.model.find({ groupId }, { _id: 0, nodeId: 1, nodeName: 1, nodeHostname: 1 }).lean()
        for (const record of records) {
            const { nodeId, nodeName, nodeHostname } = record
            results.push({ nodeId, nodeName, nodeHostname })
        }
        return results
    }
}
