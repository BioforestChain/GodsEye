import { BaseApi } from "../baseApi";
import { Injectable } from "@bfchain/util";
import { MongoHelper } from "../../helpers/mongoHelpers/mongoHelper";
import { UpgradeUtil } from "../../helpers/upgradeUtil";
import { VERSION_USE } from "../../models/dict";

@Injectable()
export class GetVersionApi extends BaseApi implements BFChainGodEyes.ApiInterface {
    constructor(private _dbHelper: MongoHelper) {
        super();
    }

    /**
     * 获取版本信息
     * @param {any} query
     * @return ApiRetData
     */
    async execute(query: any): Promise<any> {
        this.loadConfig();

        const result = await this.getVersion(query);
        return result;
    }

    async getVersion(query: any): Promise<any> {
        try {
            const use = query.use || VERSION_USE.BFCHAIN;

            if (query.version) {
                // 获取对应版本
                const version = await this._dbHelper.findOne(this._dbHelper.mongoDb.modVersion, {
                    version: UpgradeUtil.versionToNumber(query.version, true),
                    use: use,
                });

                return { status: 1, upgrade: version };
            } else {
                // 获取最新版本
                const results = await this._dbHelper.commonQueryData(
                    this._dbHelper.mongoDb.modVersion,
                    { use: use },
                    { versionNumber: -1 },
                );
                // TODO: 排序

                if (results && results.length > 0) {
                    return { status: 1, upgrade: results[0] };
                }
                throw new Error("no version info in db");
            }
        } catch (e) {
            return { status: 0, error: e };
        }
    }
}
