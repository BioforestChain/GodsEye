import { Injectable } from '@bfchain/util'
import { baseUtil } from '../helpers/utils'
import { Database } from './mongo/database'
import { VERSION_USE, PACKAGE_OS } from '../common'
import { MongoClient } from './mongo/MongoClient'
import { BFChainGodEyesMongoModel } from '../typings/model'

@Injectable()
export class VersionDB extends Database<BFChainGodEyesMongoModel.VersionInfoMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modVersion, 'VersionDB')
    }

    async getVersion(version: string, use: VERSION_USE, os: PACKAGE_OS, gensisBlockSignature: string) {
        const versionNumber = baseUtil.getVersionNumber(version)
        return await this.getOneData({ versionNumber, use, os, gensisBlockSignature }, {}, { _id: 0 })
    }

    async getLatestVersion(use: VERSION_USE, os: PACKAGE_OS, gensisBlockSignature: string) {
        return await this.getOneData({ use, os, gensisBlockSignature }, { versionNumber: -1 }, { _id: 0 })
    }
}
