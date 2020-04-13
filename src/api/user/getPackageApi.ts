import * as fs from "fs";
import * as path from "path";
import { VersionUse } from "../../models/dict/versionUse";
import { MongoHelper } from "../../helpers/mongoHelpers/mongoHelper";
import { baseUtil } from "../../helpers/baseUtil";
import { CustomError } from "../../helpers/customError";
import { Injectable } from "@bfchain/util";

@Injectable()
export class GetPackageApi implements BFChainGodEyes.RouteInterface {
    constructor(private _dbHelper: MongoHelper) {}

    async execute(query: any): Promise<any> {
        const result = await this._getPackage(query);
        return result;
    }

    private _getPackage = async (data: { use: VersionUse; version: string; fileName: string }) => {
        const use = Number(data.use) || VersionUse.bfchain;

        // 获取对应版本
        const version = await this._dbHelper.findOne(this._dbHelper.mongoDb.modVersion, {
            version: baseUtil.versionToNumber(data.version, true),
            use: use,
        });
        if (!version) {
            throw new CustomError("10101");
        }

        const filePath = path.join(
            process.cwd(),
            "/packages/" + VersionUse[use] + "/" + version.version + "/" + data.fileName,
        );
        if (!fs.existsSync(filePath)) {
            throw new CustomError("10110");
        }

        return path.resolve(filePath);
    };
}
