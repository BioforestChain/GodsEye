import { MongoHelper } from "../../helpers/mongoHelpers/mongoHelper";
import { RegexHelper } from "../../helpers/regexHelper";
import { Injectable, cacheGetter } from "@bfchain/util";
import * as os from "os";

@Injectable()
export class CheckModel {
    constructor(private _mongoHelper: MongoHelper, private _regexHelper: RegexHelper) {}

    @cacheGetter
    get model() {
        const { version, text, /* package_id, */ number1_2, numbergte0, osString } = this.rule;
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
        };
        return ruleConfigs;
    }

    @cacheGetter
    get rule() {
        return {
            osString: async (arg: any) => {
                if (arg !== "win32" && arg !== "darwin" && arg !== "linux")
                    throw "should be win32 or darwin or linux";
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
                if (Object.prototype.toString.call(arg) !== "[object Object]")
                    throw "should be an object include zh-Hans and eng";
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
