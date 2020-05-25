import { STATUS_CODE } from "../common";
import { wrapResult } from "../helpers/wrapResult";
import { Injectable, CustomError, bindThis } from "@bfchain/util";
import { LogOpHelper } from "../helpers/logOpHelper";
import * as path from "path";
import * as fs from "fs";
import { baseUtil } from "../helpers/baseUtil";
import { MongoHelper } from "../helpers/mongoHelpers/mongoHelper";
import { v1 as uuidv1 } from "uuid";
import { VERSION_USE } from "../models/dict";
import { UpgradeUtil } from "../helpers/upgradeUtil";
import { logger } from "../logger";
import { Version } from "../models/version";
import { configHelper } from "../helpers/config/configHelper";
import { RegexHelper } from "../helpers/regexHelper";

@Injectable()
export class LocalOp {
    constructor(private __mongoHelper: MongoHelper, private __regexHelper: RegexHelper) {}

    /**
     * 获取版本信息
     */
    @bindThis
    async getVersion(ctx: KoaContext) {
        const query = ctx.request.query;
        const _getVersion = async (): Promise<any> => {
            try {
                const use = query.use || VERSION_USE.BFCHAIN;

                if (query.version) {
                    // 获取对应版本
                    const version = await this.__mongoHelper.findOne(
                        this.__mongoHelper.mongoDb.modVersion,
                        {
                            version: UpgradeUtil.versionToNumber(query.version, true),
                            use: use,
                        },
                    );

                    return { status: 1, upgrade: version };
                } else {
                    // 获取最新版本
                    const results = await this.__mongoHelper.commonQueryData(
                        this.__mongoHelper.mongoDb.modVersion,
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
        };
        const respData = await _getVersion();

        // const msg = `获取版本信息：${wrapMessage(respData)}`;
        // logger.printLog(msg);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    }

    @bindThis
    async queryVersion(ctx: KoaContext) {
        const query = Object.assign({}, ctx.request.query);
        const offset = Number.isInteger(parseInt(query.offset)) ? parseInt(query.offset) : 0;
        const limit = Number.isInteger(parseInt(query.limit)) ? parseInt(query.limit) : 10;
        delete query["offset"];
        delete query["limit"];
        const infos = await this.__mongoHelper.getDataByOffsetAndLimit(
            this.__mongoHelper.mongoDb.modVersion,
            query,
            { _id: 0 },
            {},
            offset,
            limit,
        );
        const count = await this.__mongoHelper.countTable(
            this.__mongoHelper.mongoDb.modVersion,
            query,
        );
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            data: { count, infos },
            status: 1,
            msg: "query version success",
        });
    }

    @bindThis
    async updateVersion(ctx: KoaContext) {
        const body = Object.assign({}, ctx.request.body);
        const updateData = {
            i18n: {
                description: {
                    "zh-Hans": body.description,
                },
                content: {
                    "zh-Hans": body.content,
                },
            },
        };
        const res: any = await this.__mongoHelper.updateByMyself(
            this.__mongoHelper.mongoDb.modVersion,
            { id: body.id },
            { $set: updateData },
        );
        if (res.nModified !== 1) throw "update fail, please check id";
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "update version success",
        });
    }

    @bindThis
    async deleteVersion(ctx: KoaContext) {
        const body = Object.assign({}, ctx.request.body);
        const res = await this.__mongoHelper.findOneAndDeleteAsync(
            this.__mongoHelper.mongoDb.modVersion,
            { id: body.id },
        );
        if (!res) throw "delete fail, please check id";
        const useDir = res.use === 1 ? "bfchain" : "upgrade";
        const fileDir = path.join(process.cwd(), "packages", res.os, useDir, res.version);
        baseUtil.deleteDir(fileDir);
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "delete version success",
        });
    }

    /**
     * 下载更新包
     */
    @bindThis
    async getPackage(ctx: KoaContext) {
        const data: {
            use: VERSION_USE;
            version: string;
            fileName: string;
            os: string;
        } = ctx.request.query;

        const _getPackage = async () => {
            const use = Number(data.use) || VERSION_USE.BFCHAIN;

            // 获取对应版本
            const version = await this.__mongoHelper.findOne(
                this.__mongoHelper.mongoDb.modVersion,
                {
                    version: baseUtil.versionToNumber(data.version, true),
                    use: use,
                },
            );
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
        const respData = await _getPackage();
        //send file
        ctx.type = "application/x-zip-compressed";
        const startPos = this.__regexHelper.getHttpRangeStart(ctx.headers.range);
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
            const isExistVersion = await this.__mongoHelper.findOne(
                this.__mongoHelper.mongoDb.modVersion,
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

            await this.__mongoHelper.insertData(
                this.__mongoHelper.mongoDb.modVersion,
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

    /**
     * 新增节点信息
     */
    @bindThis
    async insertNodeInfo(ctx: KoaContext) {
        ctx.request.body.data.forEach((element: any) => {
            element.netType = configHelper.netType;
        });
        await this.__mongoHelper.insertData(
            this.__mongoHelper.mongoDb.modNode,
            ctx.request.body.data,
            {},
        );
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "insert nodeInfo success",
        });
    }

    @bindThis
    async updateNodeInfo(ctx: KoaContext) {
        const data = ctx.request.body;
        delete data.newInfo["netType"];
        const res: any = await this.__mongoHelper.upsertByMyself(
            this.__mongoHelper.mongoDb.modNode,
            { ip: data.ip, netType: configHelper.netType },
            data.newInfo,
        );
        if (res.nModified !== 1) throw "update fail, please check condition";
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "update nodeInfo success",
        });
    }

    @bindThis
    async queryNodeInfo(ctx: KoaContext) {
        const query = Object.assign({}, ctx.request.query);
        const offset = Number.isInteger(parseInt(query.offset)) ? parseInt(query.offset) : 0;
        const limit = Number.isInteger(parseInt(query.limit)) ? parseInt(query.limit) : 10;
        query.netType = configHelper.netType;
        const infos = await this.__mongoHelper.getDataByOffsetAndLimit(
            this.__mongoHelper.mongoDb.modNode,
            query,
            { _id: 0 },
            {},
            offset,
            limit,
        );
        const count = await this.__mongoHelper.countTable(
            this.__mongoHelper.mongoDb.modNode,
            query,
        );
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "query nodeInfo success",
            data: { infos, count },
        });
    }

    @bindThis
    async deleteNodeInfo(ctx: KoaContext) {
        const filters = Object.assign({}, ctx.request.body);
        filters.netType = configHelper.netType;
        const res = await this.__mongoHelper.findOneAndDeleteAsync(
            this.__mongoHelper.mongoDb.modNode,
            filters,
        );
        if (!res) throw "delete fail, please check condition";
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "delete nodeInfo success",
        });
    }
}
