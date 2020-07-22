import { Injectable } from '@bfchain/util'
import { Database } from './database'
import { myMongoDb } from '../myMongoDb'

@Injectable()
export class VerificationDB extends Database<BFChainGodEyesMongoModel.VerificationInfoMongoModel> {
    constructor() {
        super(myMongoDb.mainDb.modVerificationCode, 'VerificationDB')
    }

    async getByEmail(email: string) {
        return await this.getOneData({ email })
    }

    async insertOrUpdate(info: BFChainGodEyes.VerificationCodeInfo) {
        await this.model.updateOne({ email: info.email }, info, { upsert: true })
    }
}
