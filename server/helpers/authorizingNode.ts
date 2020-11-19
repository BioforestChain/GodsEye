import { BFChainPeerLicense } from '@bfchain/peer-license'
import * as v8 from 'v8'
import { Injectable } from '@bfchain/util'
import { AuthorizationKeyDB } from '../db/authorizationKeyDB'
import { UserDB } from '../db/userDB'
import { CustomError } from './moduleError/customError'
import { RESPONSE_CODE, ROLE } from '../common'
import { cryptoUtil } from './utils/cryptoUtil'

@Injectable()
export class AuthorizingNode {
    constructor(private __userDB: UserDB, private __authorizationKeyDB: AuthorizationKeyDB) {}

    /**
     * 给序列号授权
     * @param sequenceCode
     */
    async authorize(sequenceCode: string) {
        const bfchainPeerLicense = new BFChainPeerLicense()
        const keyInfo = await this.__authorizationKeyDB.model.findOne()
        if (!keyInfo) throw new CustomError(RESPONSE_CODE.AUTHORIZATION_KEY_NOT_SET)
        const passwordInfo = await this.__userDB.model.findOne({ role: ROLE.SUPER_ADMIN }, { _id: 0, password: 1 })
        if (!passwordInfo) throw new CustomError(RESPONSE_CODE.SUPER_ADMIN_NOT_EXIST)
        const licenseSecret = cryptoUtil.aes256Decrypt(keyInfo.key, passwordInfo.password)
        const resultBuffer = await bfchainPeerLicense.createLicenseByCode(sequenceCode, licenseSecret)
        return v8.deserialize(resultBuffer)
    }
}
