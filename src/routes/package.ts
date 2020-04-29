import { wrapResult, wrapMessage } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { GetPackageApi } from "../api/user/getPackageApi";
import { Injectable } from "@bfchain/util";
import * as fs from "fs";
import * as path from "path";
import { Version } from "../models/version";
import { UpgradeUtil } from "../helpers/upgradeUtil";
import { BaseUtil } from "../helpers/baseUtil";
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
    constructor(private _mongoHelper: MongoHelper, private _baseUtil: BaseUtil) {}

    execute = async (ctx: KoaContext) => {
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
            //todo 优化
            // if (!fs.existsSync(path.join(process.cwd(), `/packages/`)))
            //     fs.mkdirSync(path.join(process.cwd(), `/packages/`));
            // if (!fs.existsSync(path.join(process.cwd(), `/packages/${body.os}/`)))
            //     fs.mkdirSync(path.join(process.cwd(), `/packages/${body.os}/`));
            // if (!fs.existsSync(path.join(process.cwd(), `/packages/${body.os}/${useDir}/`)))
            //     fs.mkdirSync(path.join(process.cwd(), `/packages/${body.os}/${useDir}/`));
            // if (!fs.existsSync(fileSavePath)) fs.mkdirSync(fileSavePath);
            await this._baseUtil.mkdirSync(fileSavePath);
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
    };
}