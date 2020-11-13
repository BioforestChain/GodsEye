import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
import { BFChainGodEyesMongoModel } from '../typings/model'
import { BFChainGodEyes } from '../typings/types'

@Injectable()
export class VerificationDB extends Database<BFChainGodEyesMongoModel.VerificationInfoMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modVerificationCode, 'VerificationDB')
    }

    async getByEmail(email: string) {
        return await this.getOneData({ email })
    }

    async insertOrUpdate(info: BFChainGodEyes.VerificationCodeInfo) {
        await this.model.updateOne({ email: info.email }, info, { upsert: true })
    }
}
