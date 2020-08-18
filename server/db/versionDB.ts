import { Injectable } from '@bfchain/util'
import { baseUtil } from '../helpers/utils'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'

@Injectable()
export class VersionDB extends Database<BFChainGodEyesMongoModel.VersionInfoMongoModel> {
    constructor(private _mongoClient:MongoClient) {
        super(_mongoClient.mongoDb.modVersion, 'VersionDB')
    }

    async getVersion(version: string, use: number, os?: string) {
        version = baseUtil.getVersion(version)
        return await this.getOneData(os ? { version, use, os } : { version, use })
    }

    async getLatestVersion(use: number) {
        return await this.getOneData({ use }, { versionNumber: -1 })
    }
}
