import { BaseApi } from "../baseApi";
import { Injectable } from "@bfchain/util";

@Injectable()
export class GetVersionApi extends BaseApi implements BFChainGodEyes.ApiInterface {
    constructor() {
        super();
    }

    /**
     * 获取版本信息
     * @param {string} version
     * @return ApiRetData
     */
    async execute(version: string): Promise<BFChainGodEyes.ApiRetData> {
        this.loadConfig();
        const result = await this.getVersion(version);
        const { respData } = this.calcResult(result, "获取版本信息");
        return respData;
    }

    async getVersion(version: string): Promise<BFChainGodEyes.ApiReturnType[]> {
        try {
            let results: BFChainGodEyes.ApiReturnType[] = [];

            results.push();
            
            return results;
        } catch (e) {
            return [{ success: false, ip: '', error: e }];
        }
    }

}
