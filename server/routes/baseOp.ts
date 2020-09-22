import {
    HTTP_STATUS_CODE,
    RESPONSE_CODE,
    USER_STATUS,
    ROLE,
    VERIFICATION_CODE_VALID_TIME,
    GET_VERIFICATION_CODE_INTERCAL_TIME,
    SERVER_INFO_CACHE_DURATION_TIME,
    VERIFICATION_CODE_STATUS,
} from '../common'
import { wrapResult } from '../helpers/wrapResult'
import { sign, InvalidTokenHelper } from '../helpers/jwtToken'
import { Injectable, bindThis } from '@bfchain/util'
import { LogOpHelper } from '../helpers/logOpHelper'
import { SystemCmd } from '../helpers/systemCmd'
import { RandomStringHelper } from '../helpers/randomStringHelper'
import { GensisBlockInfoDB } from '../db/gensisBlockInfoDB'
import { MailHelper } from '../helpers/mailHelper'
import { UserDB } from '../db/userDB'
import { VerificationDB } from '../db/VerificationDB'
import { CustomError } from '../helpers/moduleError/customError'
import { CacheHelper } from '../helpers/cacheHelper'
import { DeleteUserApi } from '../helpers/apiReuse/deleteUser'
import { logger } from '../logger'

// const serverBaseInfoCache = new CacheHelper()

@Injectable()
export class BaseOp {
    constructor(
        private __randomStringHelper: RandomStringHelper,
        private __userDB: UserDB,
        private __systemCmd: SystemCmd,
        // private __logOpHelper: LogOpHelper,
        private __mailHelper: MailHelper,
        private __verificationDB: VerificationDB,
        private __gensisBlockInfoDB: GensisBlockInfoDB,
        private __cacheHelper: CacheHelper,
        private __invalidTokenHelper: InvalidTokenHelper,
        private __deleteUserApi: DeleteUserApi
    ) {}
    /**
     * 登录
     */
    @bindThis
    async login(ctx: KoaContext) {
        const body = ctx.request.body
        const user = await this.__userDB.checkUser(body.email, body.password).catch(e => {
            logger.error(e)
            throw new CustomError(RESPONSE_CODE.LOGIN_CHECK_FAIL)
        })
        const token = sign(user)
        ctx.cookies.set('jwt', token)
        //将用户从失效名单中移除
        await this.__invalidTokenHelper.del(user.uid)
        // let invalidUserMap: Map<string, Date> | undefined = this.__cacheHelper.getData('invalidUserMap')
        // if (invalidUserMap) invalidUserMap.delete(user.uid)
        // this.__logOpHelper.loginMessage(user.name)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, {
            bindingMagics: user.bindingMagics,
            name: user.name,
            role: user.role,
            status: user.status,
            token: token,
        })
    }

    /**
     * 登出
     */
    @bindThis
    async logout(ctx: KoaContext) {
        const user = ctx.userInfo
        if (user) await this.__invalidTokenHelper.set(user.uid)
        ctx.cookies.set('jwt')
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 获取,发送验证码
     */
    @bindThis
    async getVerificationCode(ctx: KoaContext) {
        let email
        const user = ctx.userInfo
        if (user) email = user.email
        //优先使用传进来的邮箱号
        if (ctx.request.query.email) email = ctx.request.query.email
        if (!email) {
            ctx.status = HTTP_STATUS_CODE.BAD_REQUEST
            throw new CustomError(RESPONSE_CODE.UNQUALIFIED_USER_EMAIL)
        }
        const codeInfo = await this.__verificationDB.getByEmail(email)
        const now = new Date()
        if (codeInfo) {
            //还没达到再次请求的时间
            if (new Date(codeInfo.createAt.getTime() + GET_VERIFICATION_CODE_INTERCAL_TIME) > now)
                throw new CustomError(RESPONSE_CODE.TIME_NOT_REACHED_FOR_REREQUEST)
        }
        const code = this.__randomStringHelper.generateVerificationCode()
        await this.__mailHelper.sendVerificationCodeMail(email, code, new Date(now.getTime() + VERIFICATION_CODE_VALID_TIME).toLocaleString())
        await this.__verificationDB.insertOrUpdate({ code, createAt: now, email, status: VERIFICATION_CODE_STATUS.UNACTICATED })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 验证验证码
     */
    @bindThis
    async verifyCode(ctx: KoaContext) {
        const { email, code } = ctx.request.body
        const codeInfo = await this.__verificationDB.getByEmail(email)
        if (codeInfo && codeInfo.status === VERIFICATION_CODE_STATUS.ACTICATED) {
            //如果验证码已激活,直接返回
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
            return
        }
        //验证码无效或已过期
        if (!codeInfo || codeInfo.createAt > new Date(new Date().getTime() + VERIFICATION_CODE_VALID_TIME) || code !== codeInfo.code)
            throw new CustomError(RESPONSE_CODE.VERIFICATION_CODE_INCALID_OR_EXPIRED)
        //修改验证码状态为已激活
        await this.__verificationDB.model.updateOne({ email }, { $set: { status: VERIFICATION_CODE_STATUS.ACTICATED } })
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 重置密码
     */
    @bindThis
    async resetUserPassword(ctx: KoaContext) {
        const { email, newPassword } = ctx.request.body
        const codeInfo = await this.__verificationDB.getByEmail(email)
        //未获取验证码或验证码未激活
        if (!codeInfo || codeInfo.status !== VERIFICATION_CODE_STATUS.ACTICATED) {
            logger.debug(`resetUserPassword error:VERIFICATION_CODE ${codeInfo && codeInfo.status}`)
            throw new CustomError(RESPONSE_CODE.RESET_PASSWORD_FAIL)
        }
        let user = await this.__userDB.getOneData({ email })
        if (!user) {
            logger.debug(`resetUserPassword error:user ${email}`)
            throw new CustomError(RESPONSE_CODE.RESET_PASSWORD_FAIL)
        }
        if (user.password !== newPassword) await this.__userDB.dbUpdate({ email }, { $set: { password: newPassword } })
        // //验证的时候不删除,这里删除(不删除,mongodb会自动删除,而且留着可以限制验证码发送间隔)
        //登录的话使token失效
        if (ctx.userInfo && ctx.userInfo.uid) await this.__invalidTokenHelper.set(ctx.userInfo.uid)
        ctx.cookies.set('jwt')
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    // /**
    //  * 获取网络类型
    //  */
    // @bindThis
    // getNetType(ctx: KoaContext) {
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, netType: configHelper.netType })
    // }

    // /**
    //  * 获取帮助页面
    //  */
    // @bindThis
    // help(ctx: KoaContext) {
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, allApi: configHelper.apiPath })
    // }

    /**
     * 关机
     */
    @bindThis
    async shutDown(ctx: KoaContext) {
        const { password } = ctx.request.body
        const myPassword = ctx.userInfo!.password
        if (myPassword !== password) {
            throw new CustomError(RESPONSE_CODE.PASSWORD_WRONG)
        }
        const msg = this.__systemCmd.shutDown()
        // this.__logOpHelper.logOp(ctx, '关闭上帝之眼')
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    // /**
    //  * 取消关机
    //  */
    // @bindThis
    // cancelShutDown(ctx: KoaContext) {
    //     const msg = this.__systemCmd.cancelShutDown()
    //     this.__logOpHelper.logOp(ctx, '取消关闭上帝之眼')
    //     ctx.body = wrapResult(HTTP_STATUS_CODE.OK, '', { status: 1, msg })
    // }

    // /**
    //  * 获取用户信息
    //  */
    // @bindThis
    // async userInfo(ctx: KoaContext) {
    //     const user = ctx.userInfo!
    //     ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, {
    //         bindingMagics: user.bindingMagics,
    //         name: user.name,
    //         role: user.role,
    //         status: user.status,
    //     })
    // }

    /**
     * 添加用户
     */
    @bindThis
    async addUser(ctx: KoaContext) {
        const args = ctx.request.body
        const password = this.__randomStringHelper.generateRandomPassword(8)
        const insertUser: { email: string; password: string; name: string; role: ROLE; status: USER_STATUS } = {
            password,
            email: args.email,
            name: args.name,
            role: args.role,
            status: USER_STATUS.UNACTICATED,
        }
        await this.__userDB.addUser(insertUser)
        await this.__mailHelper.sendAddUserMail(insertUser.email, password)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 删除用户
     */
    @bindThis
    async deleteUser(ctx: KoaContext) {
        const email = ctx.request.body.email
        const { role } = ctx.userInfo!
        const targetUser = await this.__userDB.getOneData({ email }, {}, { _id: 0, role: 1, uid: 1 })
        if (!targetUser) {
            ctx.status = HTTP_STATUS_CODE.BAD_REQUEST
            throw new CustomError(RESPONSE_CODE.USER_NOT_EXIST)
        }
        try {
            //森严的阶级制度!
            if (role === ROLE.SUPER_ADMIN) {
                if (targetUser.role !== ROLE.USER && targetUser.role !== ROLE.ADMIN) throw 'should be user or admin'
            } else if (role === ROLE.ADMIN) {
                if (targetUser.role !== ROLE.USER) throw 'should be user'
            } else {
                throw `your role wrong`
            }
        } catch (e) {
            ctx.status = HTTP_STATUS_CODE.PERMISSION_DENIED
            throw new CustomError(RESPONSE_CODE.PERMISSION_DENIED, e)
        }
        await this.__deleteUserApi.execute(targetUser.uid)
        // await this.__userDB.dbDelete({ email })
        //把用户加入token失效名单!
        await this.__invalidTokenHelper.set(targetUser.uid)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 批量删除用户
     */
    @bindThis
    async deleteUserBatch(ctx: KoaContext) {
        const { emails } = ctx.request.body
        const { role } = ctx.userInfo!
        const func = async (email: string) => {
            const targetUser = await this.__userDB.getOneData({ email }, {}, { _id: 0, role: 1, uid: 1 })
            if (!targetUser) {
                ctx.status = HTTP_STATUS_CODE.BAD_REQUEST
                throw new CustomError(RESPONSE_CODE.USER_NOT_EXIST)
            }
            try {
                //森严的阶级制度!
                if (role === ROLE.SUPER_ADMIN) {
                    if (targetUser.role !== ROLE.USER && targetUser.role !== ROLE.ADMIN) throw 'should be user or admin'
                } else if (role === ROLE.ADMIN) {
                    if (targetUser.role !== ROLE.USER) throw 'should be user'
                } else {
                    throw `your role wrong`
                }
            } catch (e) {
                ctx.status = HTTP_STATUS_CODE.PERMISSION_DENIED
                throw new CustomError(RESPONSE_CODE.PERMISSION_DENIED, e)
            }
            await this.__deleteUserApi.execute(targetUser.uid)
            await this.__invalidTokenHelper.set(targetUser.uid)
        }
        const promiseArr = []
        for (let email of emails) {
            promiseArr.push(func(email))
        }
        await Promise.all(promiseArr)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 获取用户管理列表
     */
    @bindThis
    async getUserList(ctx: KoaContext) {
        const { role, email } = ctx.userInfo!
        const project = { _id: 0, name: 1, email: 1, role: 1, bindingMagics: 1 }
        const me = await this.__userDB.getOneData({ email }, {}, project)
        let otherList: any[] = []
        if (role === ROLE.ADMIN || role === ROLE.SUPER_ADMIN) {
            // const queryConditions: any = { email: { $ne: email } }
            const queryConditions: any = {}
            if (role === ROLE.ADMIN) queryConditions.role = ROLE.USER
            else if (role === ROLE.SUPER_ADMIN) queryConditions.role = ROLE.ADMIN
            otherList = await this.__userDB.getDataByOffsetAndLimit(queryConditions, project, {}, 0, Number.MAX_SAFE_INTEGER)
        }
        const returnData = { me, otherList }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, returnData)
    }

    /**
     * 获取用户详情
     */
    @bindThis
    async getUser(ctx: KoaContext) {
        const { role, email, bindingMagics, name } = ctx.userInfo!
        const targetEmail = ctx.request.query.email
        const project = { _id: 0, name: 1, email: 1, role: 1, bindingMagics: 1 }
        let returnData
        if (targetEmail === email) {
            //我看我自己,直接返回token资料
            returnData = { name, email, role, bindingMagics }
        } else {
            //普通用户不能看别人资料,管理员可以看普通用户
            if (role === ROLE.USER) {
                logger.error(`permission denied:${role}`)
                throw `get user fail`
            }
            const targetUser = await this.__userDB.getOneData({ email: targetEmail }, {}, project)
            if (!targetUser) {
                logger.error(`not exist this user:${targetEmail}`)
                throw `get user fail`
            } else {
                if (role === ROLE.ADMIN && targetUser.role !== ROLE.USER) {
                    logger.error(`permission denied:${role},${targetUser.role}`)
                    throw `get user fail`
                }
                returnData = targetUser
            }
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, returnData)
    }

    /**
     * 修改密码
     * @param ctx
     */
    @bindThis
    async changeUserPassword(ctx: KoaContext) {
        const { oldPassword, newPassword } = ctx.request.body
        const { email, password, uid, status } = ctx.userInfo!
        if (oldPassword === newPassword) throw new CustomError(RESPONSE_CODE.SAME_OLD_PASSWORD_AND_NEW_PASSWORD)
        if (oldPassword !== password) throw new CustomError(RESPONSE_CODE.PASSWORD_WRONG)
        const updateData: { password: string; status?: USER_STATUS } = { password: newPassword }
        if (status === USER_STATUS.UNACTICATED) updateData.status = USER_STATUS.NORMAL
        await this.__userDB.model.updateOne({ email }, { $set: updateData })
        //修改成功后注销用户
        //把用户加入token失效名单!
        await this.__invalidTokenHelper.set(uid)
        ctx.cookies.set('jwt')
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL)
    }

    /**
     * 获取服务器基础信息
     * @param ctx
     */
    @bindThis
    async getServerBaseInfo(ctx: KoaContext) {
        let data
        const cacheName = CacheHelper.NAMES.SERVER_BASE_INFO
        if (this.__cacheHelper.getData(cacheName)) data = this.__cacheHelper.getData(cacheName)
        else {
            const chainCount = await this.__gensisBlockInfoDB.getCounts({})
            const managerCount = await this.__userDB.getCounts({ role: { $gte: ROLE.ADMIN } })
            const userCount = await this.__userDB.getCounts({ role: ROLE.USER })
            data = { chainCount, managerCount, userCount }
            this.__cacheHelper.setCache(cacheName, data, SERVER_INFO_CACHE_DURATION_TIME)
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, data)
    }
}
