import { Injectable, cacheGetter, bindThis } from '@bfchain/util'
import { REGEX_OBJECT, ROLE, RESPONSE_CODE } from '../../common'
import { RuleCheckOption } from './ruleCheckOption'
import { baseUtil } from '../../helpers/utils/baseUtil'
import { UserDB } from '../../db/userDB'
import * as fs from 'fs'

@Injectable()
export class CheckRule {
    constructor(private _userDB: UserDB) {}

    /**
     * 节点信息新增
     * @param arg
     */
    @bindThis
    async nodeInsert(arg: any, ctx: KoaContext) {
        await this.notEmptyArray(arg, ctx)
        for (const nodeInfo of arg) {
            await this.object(nodeInfo, ctx).catch(e => {
                throw `array element ${e}`
            })
            await this.stringOfLengthGT0(nodeInfo.ip, ctx).catch(e => {
                throw `array element's attributes ip:${e}`
            })
            // await this.node_netType(nodeInfo.netType).catch(e => {
            //     throw `array element's attributes netType:${e}`;
            // });
            await this.notEmptyStringArray(nodeInfo.secrets, ctx).catch(e => {
                throw `array element's attributes secrets:${e}`
            })
        }
    }

    /**
     * 节点信息更新时的新数据
     * @param arg
     */
    @bindThis
    async nodeUpdate_newInfo(arg: any, ctx: KoaContext) {
        await this.object(arg, ctx)
        if (Object.hasOwnProperty.call(arg, 'ip')) {
            await this.stringOfLengthGT0(arg.ip, ctx).catch(e => {
                throw `attributes ip:${e}`
            })
        }
        // if (Object.hasOwnProperty.call(arg, "netType")) {
        //     await this.node_netType(arg.netType).catch(e => {
        //         throw `attributes netType:${e}`;
        //     });
        // }
        if (Object.hasOwnProperty.call(arg, 'secrets')) {
            await this.notEmptyStringArray(arg.secrets, ctx).catch(e => {
                throw `attributes secrets:${e}`
            })
        }
    }

    // async node_netType(arg: any,ctx:KoaContext) {
    //     if (arg !== BCF_NET_TYPE.MAIN && arg !== BCF_NET_TYPE.TEST)
    //         throw `should be ${BCF_NET_TYPE.MAIN} or ${BCF_NET_TYPE.TEST}`;
    // }

    /**
     * 不为空的字符串数组
     * @param arg
     */
    @bindThis
    async notEmptyStringArray(arg: any, ctx: KoaContext) {
        await this.notEmptyArray(arg, ctx)
        for (const secret of arg) {
            await this.stringOfLengthGT0(secret, ctx).catch(e => {
                throw `element:${e}`
            })
        }
    }
    /**
     * 操作系统字符串
     * @param arg
     */
    @bindThis
    async osString(arg: any, ctx: KoaContext) {
        if (arg !== 'win32' && arg !== 'darwin' && arg !== 'linux') throw 'should be win32 or darwin or linux'
    }

    /**
     * 判断是否object
     * @param arg
     */
    @bindThis
    async object(arg: any, ctx: KoaContext) {
        if (Object.prototype.toString.call(arg) !== '[object Object]') throw 'should be an object'
    }

    /**
     * 判断是否数组
     * @param arg
     */
    @bindThis
    async array(arg: any, ctx: KoaContext) {
        if (Object.prototype.toString.call(arg) !== '[object Array]') throw 'should be an Array'
    }

    /**
     * 至少有一个元素的数组
     * @param arg
     */
    @bindThis
    async notEmptyArray(arg: any, ctx: KoaContext) {
        if (Object.prototype.toString.call(arg) !== '[object Array]' || arg.length < 1) throw 'should be an Array not empty'
    }

    /**
     * 长度大于0的字符串
     * @param arg
     */
    @bindThis
    async stringOfLengthGT0(arg: any, ctx: KoaContext) {
        let result = typeof arg === 'string' && arg.length > 0
        if (!result) throw 'should be a string of length greater than 0'
    }

    /**
     * 大于0的数字
     * @param arg
     */
    @bindThis
    async numbergte0(arg: any, ctx: KoaContext) {
        let result = true
        if (typeof arg !== 'number') result = false
        else {
            result = arg >= 0
        }
        if (!result) throw 'should be a number equal or greater than 0'
    }

    /**
     * 大于0的整数
     * @param arg
     * @param ctx
     */
    @bindThis
    async integerGte0(arg: any, ctx: KoaContext) {
        let result = true
        if (Number.isInteger(arg) === false) result = false
        if (arg < 0) result = false
        if (!result) throw 'should be a integer equal or greater than 0'
    }

    /**
     * 文本:字符串
     * @param arg
     */
    @bindThis
    async text(arg: any, ctx: KoaContext) {
        let result = typeof arg === 'string'
        if (!result) throw 'should be a string'
    }

    /**
     * version的i18n字段
     * @param arg
     */
    @bindThis
    async i18n(arg: any, ctx: KoaContext) {
        //todo i18n翻译
        await this.object(arg, ctx)
        if (typeof arg['zh-Hans'] !== 'string') throw 'zh-Hans should be a string'
        if (typeof arg['eng'] !== 'string') throw 'eng should be a string'
    }

    /**
     * 版本号
     * @param arg
     */
    @bindThis
    async version(arg: any, ctx: KoaContext) {
        let result = true
        if (typeof arg !== 'string') {
            result = false
        } else {
            result = REGEX_OBJECT.VERSION.test(arg)
        }
        if (!result) throw "should be a string following format like: '1.0.1' or 'v1.0.1' or 'V1.0.1'"
    }

    /**
     * 数字1或者2
     * @param arg
     */
    @bindThis
    async number1_2(arg: any, ctx: KoaContext) {
        let result = true
        if (typeof arg !== 'number') {
            result = false
        } else {
            result = arg === 1 || arg === 2
        }
        if (!result) throw 'should be a number between 1 and 2'
    }

    @bindThis
    async setNodeAdmin(arg: any, ctx: KoaContext) {
        await this.notEmptyArray(arg, ctx)
        for (const ele of arg) {
            await this.object(ele, ctx).catch(e => {
                throw `array element ${e}`
            })
            await this.stringOfLengthGT0(ele.ip, ctx).catch(e => {
                throw `array element's attributes ip:${e}`
            })
            await this.array(ele.addresses, ctx).catch(e => {
                throw `array element's attributes addresses:${e}`
            })
        }
    }

    /**
     * 手机号
     * @param arg
     */
    @bindThis
    async phoneNumberString(arg: any, ctx: KoaContext) {
        const result = REGEX_OBJECT.PHONE_NUMBER_STRING.test(arg)
        if (!result) throw 'should be a phone number'
    }

    /**
     * 包含大小写字母和数字,长度在8~16的字符串
     * @param arg
     */
    @bindThis
    async userPassword(arg: any, ctx: KoaContext) {
        const result = REGEX_OBJECT.USER_PASSWORD.test(arg)
        if (!result) throw 'should be a string containing uppercase letters lowercase letters and Numbers,length 6~12'
    }

    /**
     * admin或者user
     * @param arg
     */
    @bindThis
    async addUserRole(arg: any, ctx: KoaContext) {
        const myRole = ctx.userInfo!.role
        const newUserRole = arg
        if (myRole === ROLE.SUPER_ADMIN) {
            if (newUserRole !== ROLE.USER && newUserRole !== ROLE.ADMIN) throw 'should be user or admin'
        } else if (myRole === ROLE.ADMIN) {
            if (newUserRole !== ROLE.USER) throw 'should be user'
        } else {
            throw `your role wrong`
        }
    }

    @bindThis
    async file(arg: any, ctx: KoaContext) {
        if (!arg || !fs.existsSync(arg.path)) throw 'should be a file'
    }

    @bindThis
    async stringOfLength2_12(arg: any, ctx: KoaContext) {
        let result = typeof arg === 'string' && arg.length >= 2 && arg.length <= 12
        if (!result) throw 'should be a string of length greater than 0'
    }

    @bindThis
    async uniqueUserName(arg: any, ctx: KoaContext) {
        const count = await this._userDB.getCounts({ name: arg })
        if (count > 0) throw `${arg} already registered`
    }

    @bindThis
    async uniqueUserAccount(arg: any, ctx: KoaContext) {
        const count = await this._userDB.getCounts({ account: arg })
        if (count > 0) throw `${arg} already registered`
    }

    @bindThis
    async email(arg: any, ctx: KoaContext) {
        const result = REGEX_OBJECT.EMAIL.test(arg)
        if (arg && arg.length > 320) throw 'too long'
        if (!result) throw 'should be a email'
    }
}

@Injectable()
export class CheckModel {
    constructor(private _checkRule: CheckRule) {}

    private __createRuleCheckOption(checkFunctionArray: ((arg: any, ctx: KoaContext) => Promise<void>)[], errCodeArray?: RESPONSE_CODE[], optional?: boolean) {
        return new RuleCheckOption(checkFunctionArray, errCodeArray, optional)
    }

    @cacheGetter
    get model() {
        const {
            array,
            version,
            text,
            number1_2,
            numbergte0,
            osString,
            nodeInsert,
            stringOfLengthGT0,
            nodeUpdate_newInfo,
            notEmptyStringArray,
            setNodeAdmin,
            phoneNumberString,
            userPassword,
            addUserRole,
            file,
            stringOfLength2_12,
            uniqueUserName,
            uniqueUserAccount,
            integerGte0,
            email,
        } = this._checkRule

        const crco = this.__createRuleCheckOption
        /**规则数组 [检测用的函数,检测不通过时返回的错误码(可选),该参数是否选填(默认false,即必填)] */
        const ruleConfigs: { [apiTag: string]: BFChainGodEyes.RuleOption } = {
            LOGIN: {
                email: crco([stringOfLengthGT0]),
                password: crco([stringOfLengthGT0]),
            },
            LOGOUT: {},
            SHUTDOWN: {
                password: crco([stringOfLengthGT0]),
            },
            ADD_USER: {
                email: crco([email, uniqueUserAccount], [RESPONSE_CODE.UNQUALIFIED_USER_EMAIL, RESPONSE_CODE.USER_EMAIL_ALREADY_EXIST]),
                name: crco([stringOfLength2_12, uniqueUserName], [RESPONSE_CODE.UNQUALIFIED_USER_NAME, RESPONSE_CODE.USER_NAME_ALREADY_EXIST]),
                // password: crco([userPassword], [RESPONSE_CODE.UNQUALIFIED_USER_PASSWORD]),
                role: crco([addUserRole], [RESPONSE_CODE.SET_ROLE_WRONG]),
            },
            ADD_CHAIN: {
                genesisBlock: crco([file]),
                license: crco([file]),
            },
            GET_CHAIN_LIST: {
                limit: crco([integerGte0]),
                offset: crco([integerGte0]),
            },
            GET_CHAIN: {
                magic: crco([stringOfLengthGT0]),
            },
            DELETE_CHAIN: {
                magic: crco([stringOfLengthGT0]),
            },
            GET_VERIFICATION_CODE: {
                email: crco([email], [RESPONSE_CODE.UNQUALIFIED_USER_EMAIL], true),
            },
            VERIFY_VERIFICATION_CODE: {
                email: crco([stringOfLengthGT0]),
                code: crco([stringOfLengthGT0]),
            },
            RESET_USER_PASSWORD: {
                email: crco([stringOfLengthGT0]),
                // code: crco([stringOfLengthGT0]),
                newPassword: crco([stringOfLengthGT0] /* , [RESPONSE_CODE.UNQUALIFIED_USER_PASSWORD] */),
            },
            DELETE_USER: {
                email: crco([stringOfLengthGT0]),
            },
            GET_USER_LIST: {},
            CHANGE_USER_PASSWORD: {
                oldPassword: crco([stringOfLengthGT0]),
                newPassword: crco([stringOfLengthGT0] /* , [RESPONSE_CODE.UNQUALIFIED_USER_PASSWORD] */),
            },
            GET_SERVER_BASE_INFO: {},
            GET_USER: {
                email: crco([stringOfLengthGT0]),
            },
            // "POST_/api/admin/upload": {
            //     version: { checkFunction: version },
            //     description: { checkFunction: text },
            //     content: { checkFunction: text },
            //     height: { checkFunction: numbergte0 },
            //     type: { checkFunction: number1_2 },
            //     use: { checkFunction: number1_2 },
            //     os: { checkFunction: osString },
            // },
            // "PUT_/api/admin/version": {
            //     id: { checkFunction: text },
            //     description: { checkFunction: text, optional: true },
            //     content: { checkFunction: text, optional: true },
            // },
            // "DELETE_/api/admin/version": {
            //     id: { checkFunction: text },
            // },
            // "POST_/api/admin/nodeInfo": {
            //     data: { checkFunction: nodeInsert },
            // },
            // "PUT_/api/admin/nodeInfo": {
            //     ip: { checkFunction: stringOfLengthGT0 },
            //     // netType: { checkFunction: node_netType },
            //     newInfo: { checkFunction: nodeUpdate_newInfo },
            // },
            // "DELETE_/api/admin/nodeInfo": {
            //     ip: { checkFunction: stringOfLengthGT0 },
            //     // netType: { checkFunction: node_netType },
            // },
            // "PUT_/api/admin/nodeAdmin": {
            //     data: { checkFunction: setNodeAdmin },
            // },
            // "POST_/api/admin/nodeAdmin": {
            //     ips: { checkFunction: notEmptyStringArray },
            // },
        }
        return ruleConfigs
    }
}
