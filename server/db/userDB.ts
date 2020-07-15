import { Injectable } from '@bfchain/util'
import { configHelper } from '../helpers/config/configHelper'
import crypto from 'crypto'
import { Database } from './database'
import { logger } from '../logger'
import { myMongoDb } from '../myMongoDb'

@Injectable()
export class UserDB extends Database<BFChainGodEyesMongoModel.UserInfoMongoModel> {
    constructor() {
        super(myMongoDb.mainDb.modUser, 'UserDB')
    }

    /**把配置中的用户插入到数据库,重复的可能会报错,但是问题不大 */
    async saveFromConfig() {
        const configUsers = configHelper.baseConfig.userInfo
        if (configUsers && configUsers instanceof Array && configUsers.length) {
            const insertUsers = configUsers.map(x => {
                const hash = crypto.createHash('sha256')
                hash.update(x.password)
                x.password = hash.digest('hex')
                return x
            })
            /**失败一个也不影响其他记录的保存 */
            await this.dbInsert(insertUsers, { ordered: false })
        }
    }

    async checkUser(account: string, password: string) {
        if (typeof account !== 'string' || typeof password !== 'string') {
            logger.debug(`user:${[...arguments]}`)
            throw new Error(`checkUser account or password is not string`)
        }
        const user = await this.model
            .findOne({ account })
            .select({ _id: 0 })
            .lean()
        if (!user) {
            throw new Error(`can't find user. account:${account}`)
        }
        if (user.password !== password) {
            throw new Error(`password wrong. account:${account}, password:${password}`)
        }
        return user
    }
}
