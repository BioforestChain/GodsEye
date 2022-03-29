import {
    HTTP_STATUS_CODE,
    RESPONSE_CODE,
    USER_STATUS,
    ROLE,
    VERIFICATION_CODE_VALID_TIME,
    GET_VERIFICATION_CODE_INTERCAL_TIME,
    SERVER_INFO_CACHE_DURATION_TIME,
    VERIFICATION_CODE_STATUS,
} from "../common";
import { wrapResult } from "../helpers/wrapResult";
import { sign, InvalidTokenHelper } from "../helpers/jwtToken";
import { Injectable } from "@bfchain/util";
import { LogOpHelper } from "../helpers/logOpHelper";
import { SystemCmd } from "../helpers/systemCmd";
import { RandomStringHelper } from "../helpers/randomStringHelper";
import { GensisBlockInfoDB } from "../db/gensisBlockInfoDB";
import { MailHelper } from "../helpers/mailHelper";
import { UserDB } from "../db/userDB";
import { VerificationDB } from "../db/VerificationDB";
import { CustomError, BadRequestError } from "../helpers/moduleError/customError";
import { CacheHelper } from "../helpers/cacheHelper";
import { OperationalHelper } from "../helpers/operationalHelper";
import { logger } from "../logger";
import { SetApiTag } from "../helpers/apiTagHelper";
import { configHelper } from "../helpers/config/configHelper";
import { NodeIdentityDB } from "../db/NodeIdentityDB";
import { AuthorizationKeyDB } from "../db/authorizationKeyDB";
import { LeanDocument } from "mongoose";
import { InterfaceAuthDB } from "../db/interfaceAuthDB";

// const serverBaseInfoCache = new CacheHelper()

@Injectable()
export class BaseOp {
    constructor(
        private __randomStringHelper: RandomStringHelper,
        private __nodeIdentityDB: NodeIdentityDB,
        private __userDB: UserDB,
        private __systemCmd: SystemCmd,
        private __authorizationKeyDB: AuthorizationKeyDB,
        private __logOpHelper: LogOpHelper,
        private __mailHelper: MailHelper,
        private __verificationDB: VerificationDB,
        private __gensisBlockInfoDB: GensisBlockInfoDB,
        private __cacheHelper: CacheHelper,
        private __invalidTokenHelper: InvalidTokenHelper,
        private __operationalHelper: OperationalHelper,
        private __interfaceAuthDB: InterfaceAuthDB
    ) {}
    /**
     * 登录
     */
    @SetApiTag("LOGIN")
    async login(ctx: KoaContext<"LOGIN">) {
        const { email, password } = ctx.request.body;
        const user = await this.__userDB.checkUser(email, password).catch((e) => {
            logger.debug(e.message || e);
            throw new CustomError(RESPONSE_CODE.LOGIN_CHECK_FAIL);
        });
        const token = sign(user);
        ctx.cookies.set("jwt", token);
        //将用户从失效名单中移除
        await this.__invalidTokenHelper.del(user.uid);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, {
            bindingGensisBlockSignatures: user.bindingGensisBlockSignatures,
            name: user.name,
            role: user.role,
            status: user.status,
            token: token,
            uid: user.uid,
        });
        this.__logOpHelper.loginMessage(user.name);
    }

    /**
     * 登出
     */
    @SetApiTag("LOGOUT")
    async logout(ctx: KoaContext<"LOGOUT">) {
        const user = ctx.userInfo;
        if (user) await this.__invalidTokenHelper.set(user.uid);
        ctx.cookies.set("jwt");
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
    }

    /**
     * 获取,发送验证码
     */
    @SetApiTag("GET_VERIFICATION_CODE")
    async getVerificationCode(ctx: KoaContext<"GET_VERIFICATION_CODE">) {
        let email;
        const user = ctx.userInfo;
        if (user) email = user.email;
        //优先使用传进来的邮箱号
        if (ctx.request.query.email) email = ctx.request.query.email;
        if (!email) {
            ctx.status = HTTP_STATUS_CODE.BAD_REQUEST;
            throw new CustomError(RESPONSE_CODE.UNQUALIFIED_USER_EMAIL);
        }
        let userOfEmail = await this.__userDB.getOneData({ email });
        if (!userOfEmail) {
            throw new CustomError(RESPONSE_CODE.USER_NOT_EXIST);
        }
        const codeInfo = await this.__verificationDB.getByEmail(email);
        const now = new Date();
        if (codeInfo) {
            //还没达到再次请求的时间
            if (new Date(codeInfo.createAt.getTime() + GET_VERIFICATION_CODE_INTERCAL_TIME) > now)
                throw new CustomError(RESPONSE_CODE.TIME_NOT_REACHED_FOR_REREQUEST);
        }
        const code = this.__randomStringHelper.generateVerificationCode();
        await this.__mailHelper.sendVerificationCodeMail(email, code, new Date(now.getTime() + VERIFICATION_CODE_VALID_TIME).toLocaleString());
        await this.__verificationDB.insertOrUpdate({ code, createAt: now, email, status: VERIFICATION_CODE_STATUS.UNACTICATED });
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
    }

    /**
     * 验证验证码
     */
    @SetApiTag("VERIFY_VERIFICATION_CODE")
    async verifyCode(ctx: KoaContext<"VERIFY_VERIFICATION_CODE">) {
        const { email, code } = ctx.request.body;
        const codeInfo = await this.__verificationDB.getByEmail(email);
        if (codeInfo && codeInfo.status === VERIFICATION_CODE_STATUS.ACTICATED) {
            //如果验证码已激活,直接返回
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            return;
        }
        //验证码无效或已过期
        if (!codeInfo || codeInfo.createAt > new Date(new Date().getTime() + VERIFICATION_CODE_VALID_TIME) || code !== codeInfo.code)
            throw new CustomError(RESPONSE_CODE.VERIFICATION_CODE_INCALID_OR_EXPIRED);
        //修改验证码状态为已激活
        await this.__verificationDB.model.updateOne({ email }, { $set: { status: VERIFICATION_CODE_STATUS.ACTICATED } });
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
    }

    /**
     * 重置密码
     */
    @SetApiTag("RESET_USER_PASSWORD")
    async resetUserPassword(ctx: KoaContext<"RESET_USER_PASSWORD">) {
        const { email, newPassword } = ctx.request.body;
        const user = ctx.userInfo || (await this.__userDB.model.findOne({ email }, { _id: 0, role: 1, password: 1, status: 1, uid: 1 }).lean());
        if (!user) throw new CustomError(RESPONSE_CODE.USER_NOT_EXIST);
        const { role, password, status, uid } = user;
        const codeInfo = await this.__verificationDB.getByEmail(email);
        //未获取验证码或验证码未激活
        if (!codeInfo || codeInfo.status !== VERIFICATION_CODE_STATUS.ACTICATED) {
            logger.debug(`resetUserPassword error:VERIFICATION_CODE ${codeInfo && codeInfo.status}`);
            throw new CustomError(RESPONSE_CODE.RESET_PASSWORD_FAIL);
        }
        if (password !== newPassword) {
            const updateData: { password: string; status?: USER_STATUS } = { password: newPassword };
            if (status === USER_STATUS.UNACTICATED) updateData.status = USER_STATUS.NORMAL;
            if (role === ROLE.SUPER_ADMIN) await this.__authorizationKeyDB.updateByUserPassword(password, newPassword);
            await this.__nodeIdentityDB.model.deleteMany({ creator: uid });
            await this.__userDB.model.updateOne({ email }, { $set: updateData });
            // await this.__userDB.dbUpdate({ email }, { $set: { password: newPassword } })
            // //验证的时候不删除,这里删除(不删除,mongodb会自动删除,而且留着可以限制验证码发送间隔)
            //登录的话使token失效
            if (ctx.userInfo && ctx.userInfo.uid) await this.__invalidTokenHelper.set(ctx.userInfo.uid);
            ctx.cookies.set("jwt");
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
    }

    /**
     * 关机
     */
    @SetApiTag("SHUTDOWN")
    async shutDown(ctx: KoaContext<"SHUTDOWN">) {
        try {
            const { password } = ctx.request.body;
            const myPassword = ctx.userInfo!.password;
            if (myPassword !== password) {
                throw new CustomError(RESPONSE_CODE.PASSWORD_WRONG);
            }
            const msg = this.__systemCmd.shutDown();
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `关闭上帝之眼操作成功`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `关闭上帝之眼操作失败 ${err.message}`);
            throw err;
        }
    }

    /**
     * 添加用户
     */
    @SetApiTag("ADD_USER")
    async addUser(ctx: KoaContext<"ADD_USER">) {
        try {
            const { email, name, role } = ctx.request.body;
            const myRole = ctx.userInfo!.role;
            try {
                /**无法添加超级管理员，只有超级管理员能够添加运维账户
                 * 只有超级管理员与管理员能添加其他用户
                 */
                if (role === ROLE.SUPER_ADMIN) {
                    throw "can not add super admin";
                }
                if (myRole !== ROLE.SUPER_ADMIN && myRole !== ROLE.ADMIN) {
                    throw "only admin can add user";
                }
                if (role === ROLE.OPERATION && myRole !== ROLE.SUPER_ADMIN) {
                    throw "only super admin can add operation";
                }
            } catch (e) {
                throw new BadRequestError(ctx, RESPONSE_CODE.SET_ROLE_WRONG, e);
            }
            const password = this.__randomStringHelper.generateRandomPassword(8);
            const insertUser: { email: string; password: string; name: string; role: ROLE; status: USER_STATUS } = {
                password,
                email,
                name,
                role,
                status: USER_STATUS.UNACTICATED,
            };
            await this.__userDB.addUser(insertUser);
            this.__mailHelper.sendAddUserMail(insertUser.email, password);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `添加用户操作成功: ${name} - ${email}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `添加用户操作失败: ${err.message}`);
            throw err;
        }
    }

    /**
     * 删除用户
     */
    @SetApiTag("DELETE_USER")
    async deleteUser(ctx: KoaContext<"DELETE_USER">) {
        try {
            const { email } = ctx.request.body;
            const { role } = ctx.userInfo!;
            const targetUser = await this.__userDB.getOneData({ email }, {}, { _id: 0, role: 1, uid: 1 });
            if (!targetUser) {
                ctx.status = HTTP_STATUS_CODE.BAD_REQUEST;
                throw new CustomError(RESPONSE_CODE.USER_NOT_EXIST);
            }
            try {
                if (role === ROLE.SUPER_ADMIN) {
                    // 超管可以删除任意账户
                } else if (role === ROLE.ADMIN) {
                    if (targetUser.role !== ROLE.SUPER_ADMIN) {
                        // 管理员可以删除除了超管的用户
                    }
                } else {
                    // 其他角色无法删除
                    throw `target role:${targetUser.role},my role:${role}`;
                }
            } catch (e) {
                ctx.status = HTTP_STATUS_CODE.PERMISSION_DENIED;
                throw new CustomError(RESPONSE_CODE.PERMISSION_DENIED, e);
            }
            await this.__operationalHelper.deleteUser(targetUser.uid);
            // await this.__userDB.dbDelete({ email })
            //把用户加入token失效名单!
            await this.__invalidTokenHelper.set(targetUser.uid);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `删除用户操作成功: ${email} `);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `删除用户操作失败: ${err.message}`);
            throw err;
        }
    }

    /**
     * 批量删除用户
     */
    @SetApiTag("DELETE_USER_BATCH")
    async deleteUserBatch(ctx: KoaContext<"DELETE_USER_BATCH">) {
        try {
            const { emails } = ctx.request.body;
            const { role } = ctx.userInfo!;
            const func = async (email: string) => {
                const targetUser = await this.__userDB.getOneData({ email }, {}, { _id: 0, role: 1, uid: 1 });
                if (!targetUser) {
                    ctx.status = HTTP_STATUS_CODE.BAD_REQUEST;
                    throw new CustomError(RESPONSE_CODE.USER_NOT_EXIST);
                }
                try {
                    if (role === ROLE.SUPER_ADMIN) {
                        // 超管可以删除任意账户
                    } else if (role === ROLE.ADMIN) {
                        if (targetUser.role !== ROLE.SUPER_ADMIN) {
                            // 管理员可以删除除了超管的用户
                        }
                    } else {
                        // 其他角色无法删除
                        throw `target role:${targetUser.role},my role:${role}`;
                    }
                } catch (e) {
                    ctx.status = HTTP_STATUS_CODE.PERMISSION_DENIED;
                    throw new CustomError(RESPONSE_CODE.PERMISSION_DENIED, e);
                }
                await this.__operationalHelper.deleteUser(targetUser.uid);
                await this.__invalidTokenHelper.set(targetUser.uid);
            };
            const promiseArr = [];
            let emailStr = "";
            for (let email of emails) {
                emailStr += `${email}, `;
                promiseArr.push(func(email));
            }
            await Promise.all(promiseArr);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `批量删除用户操作成功: ${emailStr} `);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `批量删除用户操作失败: ${err.message}`);
            throw err;
        }
    }

    /**
     * 获取用户管理列表
     */
    @SetApiTag("GET_USER_LIST")
    async getUserList(ctx: KoaContext<"GET_USER_LIST">) {
        const { role, email } = ctx.userInfo!;
        const project = { _id: 0, name: 1, email: 1, role: 1, bindingGensisBlockSignatures: 1, uid: 1 };
        const me = await this.__userDB.getOneData({ email }, {}, project);
        let otherList: LeanDocument<BFChainGodEyesMongoModel.UserInfoMongoModel>[] = [];
        if (role === ROLE.ADMIN || role === ROLE.SUPER_ADMIN) {
            const queryConditions: any = { email: { $ne: email } };
            if (role === ROLE.ADMIN) queryConditions.role = ROLE.USER;
            // else if (role === ROLE.SUPER_ADMIN) queryConditions.role = ROLE.ADMIN //现在是看到全部  todo
            otherList = await this.__userDB.getDataByOffsetAndLimit(queryConditions, project, {}, 0, Number.MAX_SAFE_INTEGER);
        }
        const users = [me, ...otherList];
        await this.__operationalHelper.generateChainTagsByBindingGensisBlockSignatures(users);
        const returnData = { me, otherList };
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, returnData);
    }

    /**
     * 获取用户详情
     */
    @SetApiTag("GET_USER")
    async getUser(ctx: KoaContext<"GET_USER">) {
        const { role, email, bindingGensisBlockSignatures, name, uid } = ctx.userInfo!;
        const { email: targetEmail } = ctx.request.query;
        const project = { _id: 0, name: 1, email: 1, role: 1, bindingGensisBlockSignatures: 1, uid: 1 };
        let returnData;
        if (targetEmail === email) {
            //我看我自己,直接返回token资料
            returnData = { name, email, role, bindingGensisBlockSignatures, uid };
        } else {
            //普通用户不能看别人资料,管理员可以看普通用户
            // if (role === ROLE.USER) {
            //     logger.error(`permission denied:${role}`)
            //     throw `get user fail`
            // }
            const targetUser = await this.__userDB.getOneData({ email: targetEmail }, {}, project);
            if (!targetUser) {
                logger.error(`not exist this user:${targetEmail}`);
                throw `get user fail`;
            } else {
                returnData = targetUser;
            }
        }
        await this.__operationalHelper.generateChainTagsByBindingGensisBlockSignatures([returnData]);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, returnData);
    }
            /**
     * 获取当前账户的接口权限
     */
             @SetApiTag("GET_USER_PERMISSION")
             async getUserPermission(ctx: KoaContext<"GET_USER_PERMISSION">) {
                const {  role, status } = ctx.userInfo!;
                if (status === USER_STATUS.UNACTICATED) {
                    
                }
                const returnData = await this.__interfaceAuthDB.getUserInterfaceAuth(role);
                 ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, returnData);
             }

    /**
     * 修改密码
     * @param ctx
     */
    @SetApiTag("CHANGE_USER_PASSWORD")
    async changeUserPassword(ctx: KoaContext<"CHANGE_USER_PASSWORD">) {
        const { oldPassword, newPassword, accounts } = ctx.request.body;
        const { email, password, uid, status, role } = ctx.userInfo!;
        if (oldPassword === newPassword) throw new CustomError(RESPONSE_CODE.SAME_OLD_PASSWORD_AND_NEW_PASSWORD);
        if (oldPassword !== password) throw new CustomError(RESPONSE_CODE.PASSWORD_WRONG);
        const func = async (
            address: string,
            secret: {
                encryptedSecret: string;
                encryptedSecondSecret?: string;
            }
        ) => {
            await this.__nodeIdentityDB.model.updateOne(
                { address, creator: uid },
                { $set: { encryptedSecret: secret.encryptedSecret, encryptedSecondSecret: secret.encryptedSecondSecret } }
            );
        };
        if (accounts) {
            const promiseArr = [];
            for (let address in accounts) {
                promiseArr.push(func(address, accounts[address]));
            }
            await Promise.all(promiseArr);
        }
        const updateData: { password: string; status?: USER_STATUS } = { password: newPassword };
        if (status === USER_STATUS.UNACTICATED) updateData.status = USER_STATUS.NORMAL;
        if (role === ROLE.SUPER_ADMIN) await this.__authorizationKeyDB.updateByUserPassword(oldPassword, newPassword);
        await this.__userDB.model.updateOne({ email }, { $set: updateData });
        //修改成功后注销用户
        //把用户加入token失效名单!
        await this.__invalidTokenHelper.set(uid);
        ctx.cookies.set("jwt");
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
    }

    /**
     * 获取服务器基础信息
     * @param ctx
     */
    @SetApiTag("GET_SERVER_BASE_INFO")
    async getServerBaseInfo(ctx: KoaContext<"GET_SERVER_BASE_INFO">) {
        let data;
        const cacheName = CacheHelper.NAMES.SERVER_BASE_INFO;
        if (this.__cacheHelper.getData(cacheName)) data = this.__cacheHelper.getData(cacheName);
        else {
            const chainCount = await this.__gensisBlockInfoDB.getCounts({});
            const managerCount = await this.__userDB.getCounts({ role: { $gte: ROLE.ADMIN } });
            const userCount = await this.__userDB.getCounts({ role: ROLE.USER });
            // const userCount = 0
            data = { chainCount, managerCount, userCount };
            this.__cacheHelper.setCache(cacheName, data, SERVER_INFO_CACHE_DURATION_TIME);
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, data);
    }

    /**
     * 设置邮件发送服务
     * @param ctx
     */
    @SetApiTag("SET_MAIL_SEND_CONFIG")
    async setEmailSendService(ctx: KoaContext<"SET_MAIL_SEND_CONFIG">) {
        const { hostname, port, username, password, secure } = ctx.request.body;
        try {
            await this.__mailHelper.setTransporter({ hostname, port, secure, username, password });
        } catch (e) {
            logger.error(e.message);
            let code = RESPONSE_CODE.MAIL_CONFIGURATION_ERROR;
            if (e && e.command === "AUTH LOGIN") code = RESPONSE_CODE.MAIL_CONFIGURATION_AUTH_ERROR;
            else if (e && e.command === "CONN") code = RESPONSE_CODE.MAIL_CONFIGURATION_CONN_ERROR;
            throw new BadRequestError(ctx, code);
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
    }

    /**
     * 获取邮件发送服务
     * @param ctx
     */
    @SetApiTag("GET_MAIL_SEND_CONFIG")
    async getEmailSendService(ctx: KoaContext) {
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, configHelper.mail);
    }

    /**
     * 获取用户管理列表
     */
    @SetApiTag("LIST_INTERFACE")
    async getInterfaceList(ctx: KoaContext<"LIST_INTERFACE">) {
        const interfaceAuthList: BFChainGodEyes.InterfaceAuth[] = [];
        const interfaces = await this.__interfaceAuthDB.listInterface();
        for (let _interface of interfaces) {
            interfaceAuthList.push({
                interfaceName: _interface.interfaceName,
                auth: _interface.auth,
                method: _interface.method,
                path: _interface.path,
                updatedAt: _interface.updatedAt,
                canModify: _interface.canModify,
                mean: _interface.mean,
                type: _interface.type,
            });
        }
        // const
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, interfaces);
    }

    /**
     * 设置接口权限
     */
    @SetApiTag("SET_INTERFACE_AUTH")
    async setInterfaceAuth(ctx: KoaContext<"SET_INTERFACE_AUTH">) {
        const { auths } = ctx.request.body;
        let success = "";
        let error = "";
        try {
            for (const item of auths) {
                const interfaceName = item.interfaceName;
                const auth = item.auth;
                success += `${interfaceName} - ${auth}`;
                error = `${interfaceName} - ${auth}`;
                const _interfaceAuth = await this.__interfaceAuthDB.getInterfaceAuthByName(interfaceName);
                if (!_interfaceAuth) {
                    throw new BadRequestError(ctx, RESPONSE_CODE.NOT_FIND_INTERFACE);
                }
                if (!_interfaceAuth.canModify) {
                    throw new BadRequestError(ctx, RESPONSE_CODE.CANNOT_MODIFY_INTERFACE);
                }
                if (auth >= 0 && auth <= ROLE.ALLROLE) {
                    await this.__interfaceAuthDB.updateInterfaceAuth({ interfaceName }, { auth });
                } else {
                    throw new BadRequestError(ctx, RESPONSE_CODE.AUTH_PARAM_ERROR);
                }
            }
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `修改接口权限操作成功: ${success} `);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `修改接口权限操作失败: ${err.message || err.code} ${error}`);
            throw err;
        }
    }
}
