import * as fs from "fs";
import * as path from "path";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../common";
import { GetPackageApi } from "../api/user/getPackageApi";
import { Injectable, bindThis } from "@bfchain/util";
import { Version } from "../models/version";
import { UpgradeUtil } from "../helpers/upgradeUtil";
import { RegexHelper } from "../helpers/regexHelper";
import { v1 as uuidv1 } from "uuid";
import { MongoHelper } from "../helpers/mongoHelpers/mongoHelper";

@Injectable()
export class Package implements BFChainGodEyes.RouteInterface {
    constructor(
        private __getPackage: GetPackageApi,
        private _mongoHelper: MongoHelper,
        private _regexHelper: RegexHelper,
    ) {}

    /**
     * 下载更新包
     */
    @bindThis
    async getPackage(ctx: KoaContext) {
        const query = ctx.request.query;
        const respData = await this.__getPackage.execute(query);
        //send file
        ctx.type = "application/x-zip-compressed";

        const startPos = this._regexHelper.getHttpRangeStart(ctx.headers.range);
        ctx.body = fs.createReadStream(respData, {
            start: startPos,
        });
    }
    /**
     * 上传更新包
     */

    @bindThis
    async postPackage(ctx: KoaContext) {
        try {
            const body = ctx.request.body;
            const versionNumber = UpgradeUtil.versionToNumber(body.version) as number;
            const isExistVersion = await this._mongoHelper.findOne(
                this._mongoHelper.mongoDb.modVersion,
                { versionNumber, use: body.use, os: body.os },
            );
            if (isExistVersion) {
                ctx.status = STATUS_CODE.BAD_REQUEST;
                throw "this version already exist";
            }
            const files = [];
            let totalSize: number = 0;
            const versionFormatStr = UpgradeUtil.versionToNumber(body.version, true) as string;
            const useDir = body.use === 1 ? "bfchain" : "upgrade";
            const fileSavePath = path.join(
                process.cwd(),
                `/packages/${body.os}/${useDir}/${versionFormatStr}/`,
            );
            if (!fs.existsSync(fileSavePath)) {
                fs.mkdirSync(fileSavePath, { recursive: true });
            }
            const errorFiles = [];
            for (const filename in ctx.request.files) {
                const file = ctx.request.files[filename];
                if (!file.name.endsWith(".zip")) errorFiles.push(file.name);
                fs.renameSync(file.path, path.join(fileSavePath, file.name));
                files.push({ size: file.size, hash: file.hash!, name: file.name });
                totalSize += file.size;
            }
            if (errorFiles.length) throw `${errorFiles.join(",")} not zip file`;
            const versionInfo: Version = {
                id: uuidv1(),
                i18n: {
                    content: {
                        // eng: body.content,
                        "zh-Hans": body.content,
                    },
                    description: {
                        // eng: body.description,
                        "zh-Hans": body.description,
                    },
                },
                os: body.os,
                use: body.use,
                type: body.type,
                version: versionFormatStr,
                height: body.height,
                totalSize,
                files,
                versionNumber,
            };

            await this._mongoHelper.insertData(
                this._mongoHelper.mongoDb.modVersion,
                [versionInfo],
                {},
            );
            ctx.body = wrapResult(STATUS_CODE.OK, "", {
                status: 1,
                msg: "upload package success",
            });
        } catch (e) {
            if (ctx.request.files) {
                for (const filename in ctx.request.files) {
                    const file = ctx.request.files[filename];
                    if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
                }
            }
            throw e;
        }
    }
}
