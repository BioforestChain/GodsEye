import { Injectable } from '@bfchain/util'
import { configHelper } from './config/configHelper'
import { REGEX_OBJECT } from '../common'

@Injectable()
export class ProcessStartCheck {
    async checkConfigUser() {
        const user = configHelper.baseConfig.userInfo
        if (Object.prototype.toString.call(user) !== '[object Object]') throw new Error('config:userInfo should be an object')
        if (!REGEX_OBJECT.EMAIL.test(user.email)) throw new Error('config:userInfo.email illegal')
        if (!REGEX_OBJECT.USER_PASSWORD.test(user.password)) throw new Error('config:userInfo.password illegal')
        if (typeof user.name !== 'string' || user.name.length < 2 || user.name.length > 12) throw new Error('config:userInfo.name illegal')
    }
}
