import { Injectable } from '@bfchain/util'
import { Database } from './database'
import { myMongoDb } from '../myMongoDb'

@Injectable()
export class CachePersistenceDB extends Database<BFChainGodEyesMongoModel.CachePersistenceMongoModel> {
    static KEYS = { INVALID_TOKENS_UIDS: 'invalidTokensUids' }
    constructor() {
        super(myMongoDb.mainDb.modCachePersistence, 'CachePersistenceDB')
    }

    async getInvalidTokensUids() {
        let result = undefined
        const info = await this.getOneData({ key: CachePersistenceDB.KEYS.INVALID_TOKENS_UIDS })
        if (info) result = info.data
        return result
    }

    async saveInvalidTokensUids(data: object) {
        // await this.dbUpdate({ key: CachePersistenceDB.KEYS.INVALID_TOKENS_UIDS }, { $set: { data } })
        await this.model.updateOne({ key: CachePersistenceDB.KEYS.INVALID_TOKENS_UIDS }, { $set: { data } }, { upsert: true })
    }
}
