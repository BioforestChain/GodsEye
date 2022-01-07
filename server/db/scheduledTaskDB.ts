import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
// import { BFChainGodEyesMongoModel } from '../typings/model'
import { TASK_STATUS } from '../common'

@Injectable()
export class ScheduledTaskDB extends Database<BFChainGodEyesMongoModel.ScheduledTaskMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modScheduledTask, 'ScheduledTaskDB')
    }
}
