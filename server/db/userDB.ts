import { Injectable } from '@bfchain/util'
import { configHelper } from '../helpers/config/configHelper'
import crypto from 'crypto'
import { Database } from './mongo/database'
import { logger } from '../logger'
import { ROLE, USER_STATUS } from '../common'
import { MongoClient } from './mongo/MongoClient'
import { RandomStringHelper } from '../helpers/randomStringHelper'

@Injectable()
export class UserDB extends Database<BFChainGodEyesMongoModel.UserInfoMongoModel> {
    constructor(private _mongoClient: MongoClient, private _randomStringHelper: RandomStringHelper) {
        super(_mongoClient.mongoDb.modUser, 'UserDB')
    }

    static encryptPassword(password: string): string {
        return crypto
            .createHash('sha256')
            .update(password)
            .digest('hex')
    }

    /**把配置中的用户插入到数据库,重复的可能会报错,但是问题不大 */
    async saveFromConfig() {
        const configUsers = configHelper.baseConfig.userInfo
        if (configUsers && configUsers instanceof Array && configUsers.length) {
            let insertArr: BFChainGodEyes.UserInfo[] = []
            for (let u of configUsers) {
                u.password = UserDB.encryptPassword(u.password)
                u.bindingMagics = u.bindingMagics || []
                u.uid = this._randomStringHelper.generateUidByEmail(u.email)
                const exist = await this.model.findOne({ email: u.email }, { _id: 0, email: 1 })
                if (!exist) insertArr.push(u)
                // await this.model.updateOne({ email: u.email }, u, { upsert: true }).lean()
            }
            /**失败一个也不影响其他记录的保存 */
            await this.model.insertMany(insertArr, { ordered: false, rawResult: false })
        }
    }

    async checkUser(email: string, password: string) {
        if (typeof email !== 'string' || typeof password !== 'string') {
            logger.debug(`user:${[...arguments]}`)
            throw new Error(`checkUser email or password is not string`)
        }
        const user = await this.model
            .findOne({ email })
            .select({ _id: 0 })
            .lean()
        if (!user) {
            throw new Error(`can't find user. email:${email}`)
        }
        if (user.password !== password) {
            throw new Error(`password wrong. email:${email}, password:${password}`)
        }
        return user
    }

    async addUser(insertUser: { email: string; password: string; name: string; role: ROLE; status: USER_STATUS }) {
        const uid = this._randomStringHelper.generateUidByEmail(insertUser.email)
        const user = Object.assign(insertUser, { uid }, { bindingMagics: [] })
        user.bindingMagics = []
        user.password = UserDB.encryptPassword(user.password)
        await this.model.insertMany([user])
    }
}
