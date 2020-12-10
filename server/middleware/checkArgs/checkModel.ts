import { Injectable, cacheGetter, bindThis } from '@bfchain/util'
import { REGEX_OBJECT, ROLE, RESPONSE_CODE, VERSION_USE, VERSION_TYPE, PACKAGE_OS, PACKAGE_TYPE, TASK_TYPE, PROMBLE_TYPE } from '../../common'
import { RuleCheckOption } from './ruleCheckOption'
import { UserDB } from '../../db/userDB'
import * as fs from 'fs'
import { KoaContext, BFChainGodEyes } from '../../typings/types'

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
            await this.object(nodeInfo, ctx).catch((e) => {
                throw `array element ${e}`
            })
            await this.stringOfLengthGT0(nodeInfo.ip, ctx).catch((e) => {
                throw `array element's attributes ip:${e}`
            })
            // await this.node_netType(nodeInfo.netType).catch(e => {
            //     throw `array element's attributes netType:${e}`;
            // });
            await this.notEmptyStringArray(nodeInfo.secrets, ctx).catch((e) => {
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
            await this.stringOfLengthGT0(arg.ip, ctx).catch((e) => {
                throw `attributes ip:${e}`
            })
        }
        // if (Object.hasOwnProperty.call(arg, "netType")) {
        //     await this.node_netType(arg.netType).catch(e => {
        //         throw `attributes netType:${e}`;
        //     });
        // }
        if (Object.hasOwnProperty.call(arg, 'secrets')) {
            await this.notEmptyStringArray(arg.secrets, ctx).catch((e) => {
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
            await this.stringOfLengthGT0(secret, ctx).catch((e) => {
                throw `element:${e}`
            })
        }
    }
    /**
     *
     * 可为空的字符串数组
     * @param arg
     */
    @bindThis
    async stringArray(arg: any, ctx: KoaContext) {
        await this.array(arg, ctx)
        for (const secret of arg) {
            await this.stringOfLengthGT0(secret, ctx).catch((e) => {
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
     * 大于等于0的整数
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
     * 大于等于1的整数
     * @param arg
     * @param ctx
     */
    @bindThis
    async integerGte1(arg: any, ctx: KoaContext) {
        let result = true
        if (Number.isInteger(arg) === false) result = false
        if (arg < 1) result = false
        if (!result) throw 'should be a integer equal or greater than 1'
    }

    /**
     * 大于等于2的整数
     * @param arg
     * @param ctx
     */
    @bindThis
    async integerGte2(arg: any, ctx: KoaContext) {
        let result = true
        if (Number.isInteger(arg) === false) result = false
        if (arg < 2) result = false
        if (!result) throw 'should be a integer equal or greater than 2'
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
            await this.object(ele, ctx).catch((e) => {
                throw `array element ${e}`
            })
            await this.stringOfLengthGT0(ele.ip, ctx).catch((e) => {
                throw `array element's attributes ip:${e}`
            })
            await this.array(ele.addresses, ctx).catch((e) => {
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
            if (newUserRole !== ROLE.ADMIN && newUserRole !== ROLE.USER) throw 'should be admin or user'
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
        if (!result) throw 'should be a string of length between 2~12'
    }

    @bindThis
    async stringOfLength1_2000(arg: any, ctx: KoaContext) {
        let result = typeof arg === 'string' && arg.length >= 1 && arg.length <= 2000
        if (!result) throw 'should be a string of length between 1~2000'
    }

    @bindThis
    async stringOfLength2_16(arg: any, ctx: KoaContext) {
        let result = typeof arg === 'string' && arg.length >= 2 && arg.length <= 16
        if (!result) throw 'should be a string of length between 2~16'
    }

    @bindThis
    async nodePassword(arg: any, ctx: KoaContext) {
        let result = typeof arg === 'string' && arg.length >= 6 && arg.length <= 200
        if (!result) throw 'should be a string of length between 6~200'
    }

    @bindThis
    async uniqueUserName(arg: any, ctx: KoaContext) {
        const info = await this._userDB.model.findOne({ name: arg }, { _id: 0, name: 1 })
        if (info) throw `${arg} already registered`
    }

    @bindThis
    async uniqueUserEmail(arg: any, ctx: KoaContext) {
        const info = await this._userDB.model.findOne({ email: arg }, { _id: 0, email: 1 })
        if (info) throw `${arg} already registered`
    }

    @bindThis
    async email(arg: any, ctx: KoaContext) {
        const result = REGEX_OBJECT.EMAIL.test(arg)
        if (arg && arg.length > 320) throw 'too long'
        if (!result) throw 'should be a email'
    }

    @bindThis
    async host(arg: any, ctx: KoaContext) {
        let result = typeof arg === 'string' && arg.length >= 7 && arg.length <= 40
        if (!REGEX_OBJECT.HOST.test(arg)) result = false
        if (!result) throw 'should be a host string'
    }

    @bindThis
    async identityDatas(arg: any, ctx: KoaContext) {
        for (let address in arg) {
            await this.stringOfLengthGT0(address, ctx)
            const secret = arg[address]
            await this.object(secret, ctx).catch((e) => {
                throw `value:${e}`
            })
            await this.stringOfLengthGT0(secret.encryptedSecret, ctx).catch((e) => {
                throw `encryptedSecret:${e}`
            })
            if (secret.secondKey) {
                await this.stringOfLengthGT0(secret.encryptedSecondSecret, ctx).catch((e) => {
                    throw `encryptedSecondSecret:${e}`
                })
            }
        }
    }

    @bindThis
    async packageType(arg: any, ctx: KoaContext) {
        arg = Number(arg)
        if (arg !== PACKAGE_TYPE.MOBILE && arg !== PACKAGE_TYPE.PC) throw 'should be 1 or 2'
    }

    @bindThis
    async packageOs(arg: any, ctx: KoaContext) {
        if (arg !== PACKAGE_OS.ANDROID && arg !== PACKAGE_OS.IOS && arg !== PACKAGE_OS.WIN32 && arg !== PACKAGE_OS.LINUX)
            throw 'should be win32 or linux or ios or android'
    }

    @bindThis
    async versionUse(arg: any, ctx: KoaContext) {
        arg = Number(arg)
        if (arg !== VERSION_USE.BFCHAIN && arg !== VERSION_USE.UPGRADE) throw 'should be 1 or 2'
    }

    @bindThis
    async versionType(arg: any, ctx: KoaContext) {
        arg = Number(arg)
        if (arg !== VERSION_TYPE.BETA && arg !== VERSION_TYPE.STABLE) throw 'should be 1 or 2'
    }

    @bindThis
    async fileArrayNotEmpty(arg: any, ctx: KoaContext) {
        if (!arg || !arg.length) throw 'should be a file array not empty'
        await this.fileArray(arg, ctx)
    }

    @bindThis
    async fileArray(arg: any, ctx: KoaContext) {
        if (!arg || !(arg.length >= 0)) throw 'should be a file array'
        for (let file of arg) {
            await this.file(file, ctx).catch((e) => {
                throw `element ${e}`
            })
        }
    }

    @bindThis
    async identities(arg: any, ctx: KoaContext) {
        await this.object(arg, ctx)
        for (let address in arg) {
            await this.stringOfLengthGT0(address, ctx)
            const secret = arg[address]
            await this.object(secret, ctx).catch((e) => {
                throw `value:${e}`
            })
            await this.stringOfLengthGT0(secret.key, ctx).catch((e) => {
                throw `key:${e}`
            })
            if (secret.secondKey) {
                await this.stringOfLengthGT0(secret.secondKey, ctx).catch((e) => {
                    throw `secondKey:${e}`
                })
            }
        }
    }

    @bindThis
    async isBoolean(arg: any, ctx: KoaContext) {
        if (typeof arg !== 'boolean') throw 'should be a boolean'
    }

    @bindThis
    async bindIdentityData(arg: any, ctx: KoaContext) {
        await this.object(arg, ctx)
        for (let nodeId in arg) {
            await this.stringOfLengthGT0(nodeId, ctx)
            const identitiesId = arg[nodeId]
            await this.notEmptyStringArray(identitiesId, ctx).catch((e) => {
                throw `value:${e}`
            })
        }
    }

    @bindThis
    async bindData(arg: any, ctx: KoaContext) {
        await this.object(arg, ctx)
        for (let email in arg) {
            await this.stringOfLengthGT0(email, ctx)
            const bindChains = arg[email]
            await this.stringArray(bindChains, ctx).catch((e) => {
                throw `value:${e}`
            })
        }
    }

    @bindThis
    async isString(arg: any, ctx: KoaContext) {
        let result = typeof arg === 'string'
        if (!result) throw 'should be a string'
    }

    @bindThis
    async associateDatas(arg: { [nodeId: string]: { [address: string]: { key: string; secondKey?: string } } }, ctx: KoaContext) {
        await this.object(arg, ctx)
        for (let nodeId in arg) {
            await this.stringOfLengthGT0(nodeId, ctx)
            const accounts = arg[nodeId]
            for (let address in accounts) {
                await this.stringOfLengthGT0(address, ctx)
                const secret = accounts[address]
                await this.object(secret, ctx).catch((e) => {
                    throw `value:${e}`
                })
                await this.stringOfLengthGT0(secret.key, ctx).catch((e) => {
                    throw `key:${e}`
                })
                if (secret.secondKey) {
                    await this.stringOfLengthGT0(secret.secondKey, ctx).catch((e) => {
                        throw `secondKey:${e}`
                    })
                }
            }
        }
    }

    @bindThis
    async taskType(arg: any, ctx: KoaContext) {
        arg = Number(arg)
        if (arg !== TASK_TYPE.SET_NODE_CONFIG) throw 'should be 0'
    }

    @bindThis
    async isDate(arg: any, ctx: KoaContext) {
        let result = arg instanceof Date
        if (!result) throw 'should be a Date'
    }

    @bindThis
    async integer(arg: any, ctx: KoaContext) {
        let result = true
        if (Number.isInteger(arg) === false) result = false
        if (!result) throw 'should be a integer'
    }

    @bindThis
    async problemticNodeType(arg: any, ctx: KoaContext) {
        if (arg !== PROMBLE_TYPE.BEHIND_HEIGHT && arg !== PROMBLE_TYPE.CPU && arg !== PROMBLE_TYPE.DISK && arg !== PROMBLE_TYPE.MEMORY)
            throw 'should be a PROMBLE_TYPE'
    }

    @bindThis
    async integer0to100(arg: any, ctx: KoaContext) {
        let result = true
        if (Number.isInteger(arg) === false) result = false
        if (arg < 0 || arg > 100) result = false
        if (!result) throw 'should be a integer between 0 to 100'
    }

    @bindThis
    async integer1to72(arg: any, ctx: KoaContext) {
        let result = true
        if (Number.isInteger(arg) === false) result = false
        if (arg < 1 || arg > 72) result = false
        if (!result) throw 'should be a integer between 1 to 72'
    }

    @bindThis
    async timeGTNow(arg: any, ctx: KoaContext) {
        if (new Date(arg) <= new Date()) throw 'should be later than now'
    }

    @bindThis
    async nodeChangePassword(arg: any, ctx: KoaContext) {
        await this.object(arg, ctx)
        for (let nodeId in arg) {
            await this.stringOfLengthGT0(nodeId, ctx)
            const passwords = arg[nodeId]
            await this.object(passwords, ctx).catch((e) => {
                throw `value:${e}`
            })
            await this.isString(passwords.oldPassword, ctx).catch((e) => {
                throw `oldPassword:${e}`
            })
            await this.stringOfLengthGT0(passwords.newPassword, ctx).catch((e) => {
                throw `newPassword:${e}`
            })
            await this.isString(passwords.newEncryptedPassword, ctx).catch((e) => {
                throw `newEncryptedPassword:${e}`
            })
            await this.identities(passwords.accounts, ctx).catch((e) => {
                throw `accounts:${e}`
            })
        }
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
            timeGTNow,
            integer1to72,
            integer,
            isDate,
            associateDatas,
            bindIdentityData,
            bindData,
            identityDatas,
            object,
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
            stringOfLength2_16,
            uniqueUserName,
            uniqueUserEmail,
            integerGte0,
            email,
            host,
            nodePassword,
            stringArray,
            nodeChangePassword,
            packageType,
            packageOs,
            versionUse,
            versionType,
            fileArrayNotEmpty,
            fileArray,
            stringOfLength1_2000,
            isBoolean,
            integerGte1,
            integerGte2,
            identities,
            taskType,
            problemticNodeType,
            integer0to100,
        } = this._checkRule

        const crco = this.__createRuleCheckOption
        /**规则数组 [检测用的函数,检测不通过时返回的错误码(可选),该参数是否选填(默认false,即必填)] */
        const ruleConfigs: { [apiTag in BFChainGodEyes.API_TAGS]: BFChainGodEyes.RuleOption } = {
            LOGIN: {
                email: crco([stringOfLengthGT0]),
                password: crco([stringOfLengthGT0]),
            },
            LOGOUT: {},
            SHUTDOWN: {
                password: crco([stringOfLengthGT0]),
            },
            ADD_USER: {
                email: crco([email, uniqueUserEmail], [RESPONSE_CODE.UNQUALIFIED_USER_EMAIL, RESPONSE_CODE.USER_EMAIL_ALREADY_EXIST]),
                name: crco([stringOfLength2_12, uniqueUserName], [RESPONSE_CODE.UNQUALIFIED_USER_NAME, RESPONSE_CODE.USER_NAME_ALREADY_EXIST]),
                // password: crco([userPassword], [RESPONSE_CODE.UNQUALIFIED_USER_PASSWORD]),
                role: crco([addUserRole], [RESPONSE_CODE.SET_ROLE_WRONG]),
            },
            ADD_CHAIN: {
                genesisBlock: crco([file]),
                license: crco([file]),
            },
            GET_CHAIN_LIST: {
                limit: crco([integerGte0], undefined, true),
                offset: crco([integerGte0], undefined, true),
            },
            GET_CHAIN: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            DELETE_CHAIN: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            GET_CHAIN_CUSTOM_CONFIG: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
                name: crco([stringOfLengthGT0]),
            },
            SET_CHAIN_CUSTOM_CONFIG: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
                name: crco([stringOfLengthGT0]),
                config: crco([object]),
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
            DELETE_USER_BATCH: {
                emails: crco([notEmptyStringArray]),
            },
            GET_USER_LIST: {},
            CHANGE_USER_PASSWORD: {
                oldPassword: crco([stringOfLengthGT0]),
                newPassword: crco([stringOfLengthGT0] /* , [RESPONSE_CODE.UNQUALIFIED_USER_PASSWORD] */),
                accounts: crco([identityDatas], undefined, true),
            },
            GET_SERVER_BASE_INFO: {},
            GET_USER: {
                email: crco([stringOfLengthGT0]),
            },
            ADD_NODE: {
                name: crco([stringOfLength2_16], [RESPONSE_CODE.UNQUALIFIED_NODE_NAME], true),
                host: crco([host], [RESPONSE_CODE.UNQUALIFIED_NODE_HOST]),
                password: crco([nodePassword], [RESPONSE_CODE.UNQUALIFIED_NODE_PASSWORD]),
                // secrets: crco([stringArray], [RESPONSE_CODE.UNQUALIFIED_NODE_SECRET], true),
                // addresses: crco([stringArray], undefined, true),
                // accounts: crco([identities]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            // ADD_IDENTITY: {
            //     hostname: crco([stringOfLengthGT0]),
            //     gensisBlockSignature: crco([stringOfLengthGT0]),
            //     accounts: crco([identities]),
            //     // creator: crco([stringOfLengthGT0]),
            //     // secrets: crco([notEmptyStringArray]),
            //     // addresses: crco([notEmptyStringArray]),
            // },
            GET_IDENTITY_LIST: {
                // hostname: crco([stringOfLengthGT0]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                nodeIds: crco([stringArray], undefined, true),
            },
            DELETE_IDENTITY_BATCH: {
                // hostname: crco([stringOfLengthGT0]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                // creator: crco([stringOfLengthGT0]),
                // addresses: crco([notEmptyStringArray]),
                ids: crco([notEmptyStringArray]),
            },
            ADD_IDENTITY_BATCH: {
                // hostname: crco([stringOfLengthGT0]),
                // accounts: crco([object]),
                // secrets: crco([notEmptyStringArray]),
                // addresses: crco([notEmptyStringArray]),
                identityDatas: crco([identityDatas]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            ADD_NODE_BATCH: {
                nodes: crco([array]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            CLOSE_NODE_BATCH: {
                data: crco([object]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            CHANGE_NODE_PASSWORD_BATCH: {
                data: crco([nodeChangePassword]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                onlyLocal: crco([isBoolean], undefined, true),
            },
            BIND_IDENTITY_BATCH: {
                nodeIds: crco([notEmptyStringArray]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            GET_IDENTITY_KEY_BATCH: {
                nodeIds: crco([notEmptyStringArray]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            SET_IDENTITY_KEY_BATCH: {
                nodeId: crco([stringOfLengthGT0]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                accounts: crco([identities]),
                newPassword: crco([stringOfLengthGT0]),
            },
            DEL_NODE_BATCH: {
                nodeIds: crco([notEmptyStringArray]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            PROXY_NODE: {
                hostname: crco([stringOfLengthGT0]),
                data: crco([object]),
                port: crco([numbergte0], undefined, true),
                apiPath: crco([stringOfLengthGT0]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            GET_NODE_LIST: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            BIND_CHAIN: {
                bindData: crco([bindData]),
                // email: crco([stringOfLengthGT0]),
                // gensisBlockSignatures: crco([stringArray]),
            },
            // UNBIND_CHAIN: {
            //     unbindDatas: crco([object]),
            // },
            UPLOAD_PACKAGE: {
                packageFiles: crco([fileArrayNotEmpty]),
                pictures: crco([fileArray], undefined, true),
                version: crco([version]),
                packageType: crco([packageType]),
                os: crco([packageOs]),
                use: crco([versionUse]),
                versionType: crco([versionType]),
                content: crco([stringOfLength1_2000]),
                height: crco([numbergte0]),
                gensisBlockSignature: crco([stringOfLengthGT0], undefined, true),
            },
            DELETE_VERSION: {
                id: crco([stringOfLengthGT0]),
            },
            GET_VERSION_LIST: {
                limit: crco([integerGte0], undefined, true),
                offset: crco([integerGte0], undefined, true),
            },
            GET_VERSION: {
                version: crco([version]),
                os: crco([packageOs]),
                use: crco([versionUse]),
                gensisBlockSignature: crco([stringOfLengthGT0], undefined, true),
            },
            GET_LATEST_VERSION: {
                os: crco([packageOs]),
                use: crco([versionUse]),
                gensisBlockSignature: crco([stringOfLengthGT0], undefined, true),
            },
            GET_PACKAGE: {
                version: crco([version]),
                os: crco([packageOs]),
                use: crco([versionUse]),
                gensisBlockSignature: crco([stringOfLengthGT0], undefined, true),
                filename: crco([stringOfLengthGT0]),
            },
            GET_VERSION_IMAGE: {
                version: crco([version]),
                os: crco([packageOs]),
                use: crco([versionUse]),
                gensisBlockSignature: crco([stringOfLengthGT0], undefined, true),
                filename: crco([stringOfLengthGT0]),
            },
            GET_LATEST_CHAIN_DATA_INFO: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            IMPORT_CHAIN_DATA: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            ANALYZE_ASSETS: {
                limit: crco([integerGte0], undefined, true),
                offset: crco([integerGte0], undefined, true),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                address: crco([stringOfLengthGT0]),
                startHeight: crco([integerGte1]),
                endHeight: crco([integerGte1]),
                localDB: crco([isBoolean]),
            },
            ANALYZE_AWARD_DETAIL: {
                limit: crco([integerGte0], undefined, true),
                offset: crco([integerGte0], undefined, true),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                address: crco([stringOfLengthGT0]),
                startHeight: crco([integerGte1]),
                endHeight: crco([integerGte1]),
                localDB: crco([isBoolean]),
            },
            ANALYZE_DROP_BLOCK: {
                limit: crco([integerGte0], undefined, true),
                offset: crco([integerGte0], undefined, true),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                startHeight: crco([integerGte2]),
                endHeight: crco([integerGte2]),
                localDB: crco([isBoolean]),
            },
            ANALYZE_QUERY_TRANSACTION: {
                limit: crco([integerGte0], undefined, true),
                offset: crco([integerGte0], undefined, true),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                startHeight: crco([integerGte1]),
                endHeight: crco([integerGte1]),
                localDB: crco([isBoolean]),
                // signature: crco([stringOfLengthGT0], undefined, true),
                // senderId: crco([stringOfLengthGT0], undefined, true),
                // recipientId: crco([stringOfLengthGT0], undefined, true),
                // type: crco([stringOfLengthGT0], undefined, true),
            },
            ANALYZE_AWARD: {
                limit: crco([integerGte0], undefined, true),
                offset: crco([integerGte0], undefined, true),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                startRound: crco([integerGte1]),
                endRound: crco([integerGte1]),
                localDB: crco([isBoolean]),
            },
            ANALYZE_GET_CHAIN_HEIGHT: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
                localDB: crco([isBoolean]),
            },
            ANALYZE_SOURCE_TRANSACTION: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
                signature: crco([stringOfLengthGT0]),
                localDB: crco([isBoolean]),
            },
            GET_IMPORT_CHAIN_DATA_STATUS: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            EXPORT_ANALYZE_DATA_RESULT: {
                id: crco([stringOfLengthGT0]),
            },
            SET_MAIL_SEND_CONFIG: {
                hostname: crco([stringOfLengthGT0]),
                port: crco([integerGte0]),
                username: crco([stringOfLengthGT0]),
                password: crco([stringOfLengthGT0]),
                secure: crco([isBoolean]),
            },
            GET_MAIL_SEND_CONFIG: {},
            SET_NODE_PROPS: {
                name: crco([stringOfLength2_16], undefined, true),
                id: crco([stringOfLengthGT0]),
                host: crco([host], undefined, true),
                // hostname: crco([stringOfLengthGT0]),
                // gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            DOWNLOAD_APK: {
                filename: crco([stringOfLengthGT0]),
            },
            SET_NODE_CONFIG_BATCH: {
                hostnames: crco([notEmptyStringArray]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                config: crco([object]),
            },
            GET_IDENTITY_ENCRYPTED_SECRET_BATCH: {},
            SET_IDENTITY_ENCRYPTED_SECRET_BATCH: {
                accounts: crco([identityDatas]),
            },
            ASSOCIATE_IDENTITY_AND_NODE: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
                datas: crco([associateDatas]),
            },
            DISSOCIATED_IDENTITY_AND_NODE: {
                ids: crco([notEmptyStringArray]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            SET_AUTHORIZATION_KEY: {
                key: crco([stringOfLengthGT0]),
            },
            AUTHORIZE: {
                sequenceCode: crco([stringOfLengthGT0]),
                orderNumber: crco([stringOfLengthGT0]),
                target: crco([stringOfLengthGT0]),
            },
            GET_AUTHORIZATION_KEY: {},
            GET_AUTHORIZE_RECORD: {
                limit: crco([integerGte0], undefined, true),
                offset: crco([integerGte0], undefined, true),
            },
            ADD_SCHEDULED_TASK: {
                name: crco([stringOfLengthGT0]),
                data: crco([object]),
                time: crco([integerGte0]),
                height: crco([integer]),
                nodeIds: crco([notEmptyStringArray]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                type: crco([taskType]),
            },
            EDIT_SCHEDULED_TASK: {
                name: crco([stringOfLengthGT0]),
                data: crco([object]),
                time: crco([timeGTNow]),
                height: crco([integer]),
                nodeIds: crco([notEmptyStringArray]),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                groupId: crco([stringOfLengthGT0]),
            },
            STOP_SCHEDULED_TASK: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
                groupId: crco([stringOfLengthGT0]),
            },
            GET_SCHEDULED_TASK_LIST: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
                limit: crco([integerGte0], undefined, true),
                offset: crco([integerGte0], undefined, true),
            },
            GET_SCHEDULED_TASK_RECORD: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
                limit: crco([integerGte0], undefined, true),
                offset: crco([integerGte0], undefined, true),
                groupId: crco([stringOfLengthGT0]),
            },
            GET_PROBLEMTIC_NODE_INFO: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            GET_PROBLEMTIC_NODE_DETAILS: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
                type: crco([problemticNodeType]),
            },
            GET_SCHEDULED_TASK_TEMPLE: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
                groupId: crco([stringOfLengthGT0]),
            },
            SET_NOTICE_CONFIG: {
                emailEnable: crco([isBoolean]),
                cpu: crco([integer0to100]),
                memory: crco([integer0to100]),
                disk: crco([integer0to100]),
                behindHeight: crco([integerGte1]),
                noticeCycle: crco([integer1to72]),
            },
            GET_NOTICE_CONFIG: {},
            GET_NODE_INFO: {
                name: crco([stringOfLengthGT0], undefined, true),
                hostname: crco([stringOfLengthGT0], undefined, true),
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            GET_TOTAL_PROFITS: {
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            GET_PROFITS_LIST: {
                keyword: crco([stringOfLengthGT0], undefined, true),
                timestamp: crco([integerGte0], undefined, true),
                gensisBlockSignature: crco([stringOfLengthGT0]),
            },
            GET_NODE_PROFITS_LIST: {
                keyword: crco([stringOfLengthGT0], undefined, true),
                timestamp: crco([integerGte0], undefined, true),
                gensisBlockSignature: crco([stringOfLengthGT0]),
                limit: crco([integerGte0], undefined, true),
                offset: crco([integerGte0], undefined, true),
            },
        }
        return ruleConfigs
    }
}
