import { MongoHelper } from "../../helpers/mongoHelpers/mongoHelper";
import { RegexHelper } from "../../helpers/regexHelper";
import { Injectable, cacheGetter } from "@bfchain/util";
import { BCF_NET_TYPE } from "../../models/dict";

@Injectable()
export class CheckModel {
    constructor(private _mongoHelper: MongoHelper, private _regexHelper: RegexHelper) {}

    @cacheGetter
    get model() {
        const {
            version,
            text,
            /* package_id, */ number1_2,
            numbergte0,
            osString,
            nodeInsert,
            node_netType,
            stringOfLengthGT0,
            nodeUpdate_newInfo,
        } = this.rule;
        const ruleConfigs: {
            [model: string]: {
                [key: string]: { optional?: boolean; checkFunction: (arg: any) => Promise<void> };
            };
        } = {
            "POST_/api/admin/upload": {
                version: { checkFunction: version },
                description: { checkFunction: text },
                content: { checkFunction: text },
                height: { checkFunction: numbergte0 },
                type: { checkFunction: number1_2 },
                use: { checkFunction: number1_2 },
                os: { checkFunction: osString },
                // id: package_id,
            },
            "PUT_/api/admin/version": {
                id: { checkFunction: text },
                description: { checkFunction: text, optional: true },
                content: { checkFunction: text, optional: true },
            },
            "DELETE_/api/admin/version": {
                id: { checkFunction: text },
            },
            "POST_/api/admin/nodeInfo": {
                data: { checkFunction: nodeInsert },
            },
            "PUT_/api/admin/nodeInfo": {
                ip: { checkFunction: stringOfLengthGT0 },
                // netType: { checkFunction: node_netType },
                newInfo: { checkFunction: nodeUpdate_newInfo },
            },
            "DELETE_/api/admin/nodeInfo": {
                ip: { checkFunction: stringOfLengthGT0 },
                // netType: { checkFunction: node_netType },
            },
        };
        return ruleConfigs;
    }

    @cacheGetter
    get rule() {
        return {
            nodeInsert: async (arg: any) => {
                await this.rule.notEmptyArray(arg);
                for (const nodeInfo of arg) {
                    await this.rule.object(nodeInfo).catch(e => {
                        throw `array element ${e}`;
                    });
                    await this.rule.stringOfLengthGT0(nodeInfo.ip).catch(e => {
                        throw `array element's attributes ip:${e}`;
                    });
                    // await this.rule.node_netType(nodeInfo.netType).catch(e => {
                    //     throw `array element's attributes netType:${e}`;
                    // });
                    await this.rule.node_secrets(nodeInfo.secrets).catch(e => {
                        throw `array element's attributes secrets:${e}`;
                    });
                }
            },
            nodeUpdate_newInfo: async (arg: any) => {
                await this.rule.object(arg);
                if (Object.hasOwnProperty.call(arg, "ip")) {
                    await this.rule.stringOfLengthGT0(arg.ip).catch(e => {
                        throw `attributes ip:${e}`;
                    });
                }
                // if (Object.hasOwnProperty.call(arg, "netType")) {
                //     await this.rule.node_netType(arg.netType).catch(e => {
                //         throw `attributes netType:${e}`;
                //     });
                // }
                if (Object.hasOwnProperty.call(arg, "secrets")) {
                    await this.rule.node_secrets(arg.secrets).catch(e => {
                        throw `attributes secrets:${e}`;
                    });
                }
            },
            node_netType: async (arg: any) => {
                if (arg !== BCF_NET_TYPE.MAIN && arg !== BCF_NET_TYPE.TEST)
                    throw `should be ${BCF_NET_TYPE.MAIN} or ${BCF_NET_TYPE.TEST}`;
            },
            node_secrets: async (arg: any) => {
                await this.rule.notEmptyArray(arg);
                for (const secret of arg) {
                    await this.rule.stringOfLengthGT0(secret).catch(e => {
                        throw `element:${e}`;
                    });
                }
            },
            osString: async (arg: any) => {
                if (arg !== "win32" && arg !== "darwin" && arg !== "linux")
                    throw "should be win32 or darwin or linux";
            },
            object: async (arg: any) => {
                if (Object.prototype.toString.call(arg) !== "[object Object]")
                    throw "should be an object";
            },
            array: async (arg: any) => {
                if (Object.prototype.toString.call(arg) !== "[object Array]")
                    throw "should be an Array";
            },
            notEmptyArray: async (arg: any) => {
                if (Object.prototype.toString.call(arg) !== "[object Array]" || arg.length < 1)
                    throw "should be an Array not empty";
            },
            stringOfLengthGT0: async (arg: any) => {
                let result = typeof arg === "string" && arg.length > 0;
                if (!result) throw "should be a string of length greater than 0";
            },
            numbergte0: async (arg: any) => {
                let result = true;
                if (typeof arg !== "number") result = false;
                else {
                    result = arg >= 0;
                }
                if (!result) throw "should be a number equal or greater than 0";
            },
            text: async (arg: any) => {
                let result = typeof arg === "string";
                if (!result) throw "should be a string";
            },
            i18n: async (arg: any) => {
                //todo i18n翻译
                await this.rule.object(arg);
                // if (Object.prototype.toString.call(arg) !== "[object Object]")
                //     throw "should be an object include zh-Hans and eng";
                if (typeof arg["zh-Hans"] !== "string") throw "zh-Hans should be a string";
                if (typeof arg["eng"] !== "string") throw "eng should be a string";
            },
            version: async (arg: any) => {
                let result = true;
                if (typeof arg !== "string") {
                    result = false;
                } else {
                    result = this._regexHelper.regexObject.version.test(arg);
                }
                if (!result)
                    throw "should be a string following format like: '1.0.1' or 'v1.0.1' or 'V1.0.1'";
            },
            // package_id: async (arg: any) => {
            //     let result = true;
            //     if (typeof arg !== "string" || arg.length === 0) {
            //         throw "should be a string of length greater than 0";
            //     } else {
            //         const idInDb = await this._mongoHelper.findOne(
            //             this._mongoHelper.mongoDb.modVersion,
            //             { id: arg },
            //         );
            //         result = !idInDb;
            //     }
            //     if (!result) throw "aleardy exist";
            // },
            number1_2: async (arg: any) => {
                let result = true;
                if (typeof arg !== "number") {
                    result = false;
                } else {
                    result = arg === 1 || arg === 2;
                }
                if (!result) throw "should be a number between 1 and 2";
            },
        };
    }
}
