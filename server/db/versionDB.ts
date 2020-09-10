import { Injectable } from '@bfchain/util'
import { baseUtil } from '../helpers/utils'
import { Database } from './mongo/database'
import { VERSION_USE, PACKAGE_OS } from '../common'
import { MongoClient } from './mongo/MongoClient'

@Injectable()
export class VersionDB extends Database<BFChainGodEyesMongoModel.VersionInfoMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modVersion, 'VersionDB')
    }

    async getVersion(version: string, use: VERSION_USE, os: PACKAGE_OS, magic: string) {
        const versionNumber = baseUtil.getVersionNumber(version)
        return await this.getOneData({ versionNumber, use, os, magic }, {}, { _id: 0 })
    }

    async getLatestVersion(use: VERSION_USE, os: PACKAGE_OS, magic: string) {
        return await this.getOneData({ use, os, magic }, { versionNumber: -1 }, { _id: 0 })
    }
}
