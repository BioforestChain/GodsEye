import { BaseApi } from "../baseApi";
import { Injectable } from "@bfchain/util";
import { dataHelper } from "../../helpers/dataHelper";
import { UpgradeUtil } from "../../helpers/upgradeUtil";
import { Version, VersionUse } from "../../models/version";

@Injectable()
export class GetVersionApi extends BaseApi implements BFChainGodEyes.ApiInterface {
    constructor() {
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
            const use = query.use || VersionUse.bfchain;

            if (query.version) {
                // 获取对应版本
                const version = await dataHelper.findOne({
                    version: UpgradeUtil.versionToNumber(query.version, true),
                    use: use,
                });

                return { status: 1, upgrade: version };
            } else {
                // 获取最新版本
                const results = await dataHelper.find({ use: use });
                // TODO: 排序

                if (results && results.length > 0) {
                    return { status: 1, upgrade: results[0] };
                }
            }
        } catch (e) {
            return { status: 0, error: e };
        }
    }

}
