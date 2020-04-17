import { wrapResult, wrapMessage } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { GetPackageApi } from "../api/user/getPackageApi";
import { Injectable } from "@bfchain/util";
import * as fs from "fs";
import * as path from "path";
import { Version } from "../models/version";
import { UpgradeUtil } from "../helpers/upgradeUtil";
import { v1 as uuidv1 } from "uuid";
import { MongoHelper } from "../helpers/mongoHelpers/mongoHelper";

/**
 * 下载更新包
 */
@Injectable()
export class GetPackage implements BFChainGodEyes.RouteInterface {
    constructor(private __getPackage: GetPackageApi) {}

    execute = async (ctx: KoaContext) => {
        const query = ctx.request.query;
        const respData = await this.__getPackage.execute(query);
        //send file
        ctx.type = "application/x-zip-compressed";
        ctx.body = fs.createReadStream(respData);
    };
}

@Injectable()
export class PostPackage implements BFChainGodEyes.RouteInterface {
    constructor(private _mongoHelper: MongoHelper) {}

    execute = async (ctx: KoaContext) => {
        // console.log(ctx.request.files);
        const body = ctx.request.body;
        const files = [];
        let totalSize: number = 0;
        const versionDir = UpgradeUtil.versionToNumber(body.version, true);
        const useDir = body.use === 1 ? "bfchain" : "upgrade";
        const fileSavePath = path.join(process.cwd(), `/packages/${useDir}/${versionDir}/`);
        if (!fs.existsSync(fileSavePath)) fs.mkdirSync(fileSavePath);
        for (const filename in ctx.request.files) {
            const file = ctx.request.files[filename];
            fs.renameSync(file.path, path.join(fileSavePath, file.name));
            files.push({ size: file.size, hash: file.hash!, name: file.name });
            totalSize += file.size;
        }
        const versionInfo: Version = {
            id: uuidv1(),
            i18n: {
                content: body.content,
                description: body.description,
            },
            use: body.use,
            type: body.type,
            version: body.version,
            height: body.height,
            totalSize,
            files,
            versionNumber: UpgradeUtil.versionToNumber(body.version) as number,
        };

        await this._mongoHelper.insertData(this._mongoHelper.mongoDb.modVersion, [versionInfo], {});
        ctx.body = wrapResult(STATUS_CODE.OK, "");
    };
}
