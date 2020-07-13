import { Injectable, cacheGetter, bindThis } from '@bfchain/util'
import { REGEX_OBJECT, ROLE } from '../../common'
import * as fs from 'fs'

@Injectable()
export class CheckRule {
    constructor() {}

    /**
     * 节点信息新增
     * @param arg
     */
    @bindThis
    async nodeInsert(arg: any) {
        await this.notEmptyArray(arg)
        for (const nodeInfo of arg) {
            await this.object(nodeInfo).catch(e => {
                throw `array element ${e}`
            })
            await this.stringOfLengthGT0(nodeInfo.ip).catch(e => {
                throw `array element's attributes ip:${e}`
            })
            // await this.node_netType(nodeInfo.netType).catch(e => {
            //     throw `array element's attributes netType:${e}`;
            // });
            await this.notEmptyStringArray(nodeInfo.secrets).catch(e => {
                throw `array element's attributes secrets:${e}`
            })
        }
    }

    /**
     * 节点信息更新时的新数据
     * @param arg
     */
    @bindThis
    async nodeUpdate_newInfo(arg: any) {
        await this.object(arg)
        if (Object.hasOwnProperty.call(arg, 'ip')) {
            await this.stringOfLengthGT0(arg.ip).catch(e => {
                throw `attributes ip:${e}`
            })
        }
        // if (Object.hasOwnProperty.call(arg, "netType")) {
        //     await this.node_netType(arg.netType).catch(e => {
        //         throw `attributes netType:${e}`;
        //     });
        // }
        if (Object.hasOwnProperty.call(arg, 'secrets')) {
            await this.notEmptyStringArray(arg.secrets).catch(e => {
                throw `attributes secrets:${e}`
            })
        }
    }

    // async node_netType(arg: any) {
    //     if (arg !== BCF_NET_TYPE.MAIN && arg !== BCF_NET_TYPE.TEST)
    //         throw `should be ${BCF_NET_TYPE.MAIN} or ${BCF_NET_TYPE.TEST}`;
    // }

    /**
     * 不为空的字符串数组
     * @param arg
     */
    @bindThis
    async notEmptyStringArray(arg: any) {
        await this.notEmptyArray(arg)
        for (const secret of arg) {
            await this.stringOfLengthGT0(secret).catch(e => {
                throw `element:${e}`
            })
        }
    }
    /**
     * 操作系统字符串
     * @param arg
     */
    @bindThis
    async osString(arg: any) {
        if (arg !== 'win32' && arg !== 'darwin' && arg !== 'linux') throw 'should be win32 or darwin or linux'
    }

    /**
     * 判断是否object
     * @param arg
     */
    @bindThis
    async object(arg: any) {
        if (Object.prototype.toString.call(arg) !== '[object Object]') throw 'should be an object'
    }

    /**
     * 判断是否数组
     * @param arg
     */
    @bindThis
    async array(arg: any) {
        if (Object.prototype.toString.call(arg) !== '[object Array]') throw 'should be an Array'
    }

    /**
     * 至少有一个元素的数组
     * @param arg
     */
    @bindThis
    async notEmptyArray(arg: any) {
        if (Object.prototype.toString.call(arg) !== '[object Array]' || arg.length < 1) throw 'should be an Array not empty'
    }

    /**
     * 长度大于0的字符串
     * @param arg
     */
    @bindThis
    async stringOfLengthGT0(arg: any) {
        let result = typeof arg === 'string' && arg.length > 0
        if (!result) throw 'should be a string of length greater than 0'
    }

    /**
     * 大于0的数字
     * @param arg
     */
    @bindThis
    async numbergte0(arg: any) {
        let result = true
        if (typeof arg !== 'number') result = false
        else {
            result = arg >= 0
        }
        if (!result) throw 'should be a number equal or greater than 0'
    }

    /**
     * 文本:字符串
     * @param arg
     */
    @bindThis
    async text(arg: any) {
        let result = typeof arg === 'string'
        if (!result) throw 'should be a string'
    }

    /**
     * version的i18n字段
     * @param arg
     */
    @bindThis
    async i18n(arg: any) {
        //todo i18n翻译
        await this.object(arg)
        if (typeof arg['zh-Hans'] !== 'string') throw 'zh-Hans should be a string'
        if (typeof arg['eng'] !== 'string') throw 'eng should be a string'
    }

    /**
     * 版本号
     * @param arg
     */
    @bindThis
    async version(arg: any) {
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
    async number1_2(arg: any) {
        let result = true
        if (typeof arg !== 'number') {
            result = false
        } else {
            result = arg === 1 || arg === 2
        }
        if (!result) throw 'should be a number between 1 and 2'
    }

    @bindThis
    async setNodeAdmin(arg: any) {
        await this.notEmptyArray(arg)
        for (const ele of arg) {
            await this.object(ele).catch(e => {
                throw `array element ${e}`
            })
            await this.stringOfLengthGT0(ele.ip).catch(e => {
                throw `array element's attributes ip:${e}`
            })
            await this.array(ele.addresses).catch(e => {
                throw `array element's attributes addresses:${e}`
            })
        }
    }

    /**
     * 手机号
     * @param arg
     */
    @bindThis
    async phoneNumberString(arg: any) {
        const result = REGEX_OBJECT.PHONE_NUMBER_STRING.test(arg)
        if (!result) throw 'should be a phone number'
    }

    /**
     * 包含大小写字母和数字,长度在8~16的字符串
     * @param arg
     */
    @bindThis
    async userPassword(arg: any) {
        const result = REGEX_OBJECT.USER_PASSWORD.test(arg)
        if (!result) throw 'should be a string containing uppercase letters lowercase letters and Numbers,length 8~16'
    }

    /**
     * admin或者user
     * @param arg
     */
    @bindThis
    async addUserRole(arg: any) {
        const result = arg === ROLE.ADMIN || arg === ROLE.USER
        if (!result) throw 'should be user or admin'
    }

    @bindThis
    async file(arg: any) {
        if (!arg || !fs.existsSync(arg.path)) throw 'should be a file'
    }
}

type RuleOption = {
    [key: string]: [(arg: any) => Promise<void>, boolean?] | RuleOption
}

@Injectable()
export class CheckModel {
    constructor(private _checkRule: CheckRule) {}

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
        } = this._checkRule
        const ruleConfigs: { [apiTag: string]: RuleOption } = {
            LOGIN: {
                username: [stringOfLengthGT0],
                password: [stringOfLengthGT0],
            },
            LOGOUT: {},
            SHUTDOWN: {
                password: [stringOfLengthGT0],
            },
            ADD_USER: {
                username: [phoneNumberString],
                password: [userPassword],
                role: [addUserRole],
            },
            ADD_CHAIN: {
                genesisBlock: [file],
                license: [file],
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
