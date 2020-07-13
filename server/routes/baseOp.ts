import { CLIENT_PATH, HTTP_STATUS_CODE } from '../common'
import { wrapResult } from '../helpers/wrapResult'
import { sign, decodeByContext, decode } from '../helpers/jwtToken'
import { Injectable, bindThis } from '@bfchain/util'
import { LogOpHelper } from '../helpers/logOpHelper'
import { SystemCmd } from '../helpers/systemCmd'
import { configHelper } from '../helpers/config/configHelper'
import * as path from 'path'
import * as fs from 'fs'
import { UserDB } from '../db/userDB'
import { baseUtil } from '../helpers/utils'
import { logger } from '../logger'

@Injectable()
export class BaseOp {
    constructor(private __userDB: UserDB, private __systemCmd: SystemCmd, private __logOpHelper: LogOpHelper) {}
    /**
     * 登录
     */
    @bindThis
    async login(ctx: KoaContext) {
        const body = ctx.request.body
        const user = await this.__userDB.checkUser(body.username, body.password)
        if (!user) {
            throw new Error('login fail')
        }
        const token = sign(user.toJSON())
        ctx.cookies.set('jwt', token)
        this.__logOpHelper.loginMessage(user.name)
        ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg: 'login success', username: user.username, role: user.role })
    }

    /**
     * 登出
     */
    @bindThis
    logout(ctx: KoaContext) {
        ctx.cookies.set('jwt')
        ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg: 'logout success' })
    }

    /**
     * 获取网络类型
     */
    @bindThis
    getNetType(ctx: KoaContext) {
        ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, netType: configHelper.netType })
    }

    /**
     * 获取帮助页面
     */
    @bindThis
    help(ctx: KoaContext) {
        ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, allApi: configHelper.apiPath })
    }

    /**
     * 关机
     */
    @bindThis
    shutDown(ctx: KoaContext) {
        const body = ctx.request.body
        const password: string = body.password
        const userInfo = decodeByContext(ctx)
        if (userInfo.password !== password) {
            throw new Error('wrong password')
        }
        const msg = this.__systemCmd.shutDown()
        this.__logOpHelper.logOp(ctx, '关闭上帝之眼')
        ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg })
    }

    /**
     * 取消关机
     */
    @bindThis
    cancelShutDown(ctx: KoaContext) {
        const msg = this.__systemCmd.cancelShutDown()
        this.__logOpHelper.logOp(ctx, '取消关闭上帝之眼')
        ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg })
    }

    /**
     * 获取用户信息
     */
    @bindThis
    userInfo(ctx: KoaContext) {
        const token = ctx.cookies.get('jwt')
        const userInfo = decode(token as string)
        ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, username: userInfo.username, role: userInfo.role })
    }

    /**
     * 获取用户信息
     */
    @bindThis
    async addUser(ctx: KoaContext) {
        await this.__userDB.dbInsert([ctx.request.body])
        ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1 })
    }
}
