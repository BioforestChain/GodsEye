import * as fs from "fs";
import * as path from "path";
import { VERSION_USE } from "../../models/dict";
import { MongoHelper } from "../../helpers/mongoHelpers/mongoHelper";
import { BaseUtil } from "../../helpers/baseUtil";
import { CustomError } from "../../helpers/customError";
import { Injectable } from "@bfchain/util";
import { logger } from "../../logger";

@Injectable()
export class GetPackageApi implements BFChainGodEyes.RouteInterface {
    constructor(private _dbHelper: MongoHelper, private _baseUtil: BaseUtil) {}

    async execute(query: any): Promise<any> {
        const result = await this._getPackage(query);
        return result;
    }

    private _getPackage = async (data: {
        use: VERSION_USE;
        version: string;
        fileName: string;
        os: string;
    }) => {
        const use = Number(data.use) || VERSION_USE.BFCHAIN;

        // 获取对应版本
        const version = await this._dbHelper.findOne(this._dbHelper.mongoDb.modVersion, {
            version: this._baseUtil.versionToNumber(data.version, true),
            use: use,
        });
        if (!version) {
            throw new CustomError("10101");
        }

        const filePath = path.join(
            process.cwd(),
            "/packages/" +
                data.os +
                "/" +
                String.prototype.toLocaleLowerCase.call(VERSION_USE[use]) +
                "/" +
                version.version +
                "/" +
                data.fileName,
        );
        if (!fs.existsSync(filePath)) {
            logger.debug(`err requst filePath:${filePath}`);
            throw new CustomError("10110");
        }

        return path.resolve(filePath);
    };
}
