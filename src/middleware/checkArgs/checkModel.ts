import { MongoHelper } from "../../helpers/mongoHelpers/mongoHelper";
import { RegexHelper } from "../../helpers/regexHelper";
import { Injectable, cacheGetter } from "@bfchain/util";

@Injectable()
export class CheckModel {
    constructor(private _mongoHelper: MongoHelper, private _regexHelper: RegexHelper) {}

    @cacheGetter
    get model() {
        const { version, text, /* package_id, */ number1_2 } = this.rule;
        const ruleConfigs: {
            [model: string]: { [key: string]: (arg: any) => Promise<void> };
        } = {
            package: {
                version: version,
                description: text,
                content: text,
                height: text,
                // id: package_id,
                type: number1_2,
                use: number1_2,
            },
        };
        return ruleConfigs;
    }

    @cacheGetter
    get rule() {
        return {
            text: async (arg: any) => {
                let result = typeof arg === "string";
                if (!result) throw "should be a string";
            },
            i18n: async (arg: any) => {
                //todo 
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
