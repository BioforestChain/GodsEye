import { Injectable } from '@bfchain/util'
import { Database } from './mongo/database'
import { MongoClient } from './mongo/MongoClient'
// import { BFChainGodEyesMongoModel } from '../typings/model'
import { cryptoUtil } from '../helpers/utils/cryptoUtil'

@Injectable()
export class AuthorizationKeyDB extends Database<BFChainGodEyesMongoModel.AuthorizationKeyMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modAuthorizationKey, 'AuthorizationKeyDB')
    }

    /**
     * 超级管理员更新密码时,更新授权密钥
     * @param oldUserPassword
     * @param newUserPassword
     */
    async updateByUserPassword(oldUserPassword: string, newUserPassword: string) {
        const currentKeyInfo = await this.model.findOne({})
        if (!currentKeyInfo) return
        const secret = cryptoUtil.aes256Decrypt(currentKeyInfo.key, oldUserPassword)
        const newKeyInfo = new this.model({ key: cryptoUtil.aes256Encrypt(secret, newUserPassword, 1) })
        await newKeyInfo.save()
    }
}
