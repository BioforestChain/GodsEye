import { wrapResult, wrapMessage } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { GetVersionApi } from "../api/user/getVersionApi";
import { Injectable } from "@bfchain/util";
import { logger } from "../logger";
import { MongoHelper } from "../helpers/mongoHelpers/mongoHelper";
import { BaseUtil } from "../helpers/baseUtil";
import path = require("path");

/**
 * 获取版本信息
 */
@Injectable()
export class GetVersion implements BFChainGodEyes.RouteInterface {
    constructor(private __getVersionApi: GetVersionApi) {}

    execute = async (ctx: KoaContext) => {
        const query = ctx.request.query;
        const respData = await this.__getVersionApi.execute(query);

        // const msg = `获取版本信息：${wrapMessage(respData)}`;
        // logger.printLog(msg);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}

@Injectable()
export class QueryVersion implements BFChainGodEyes.RouteInterface {
    constructor(private _mongoHelper: MongoHelper) {}

    execute = async (ctx: KoaContext) => {
        const query = Object.assign({}, ctx.request.query);
        try {
            const offset = Number.isInteger(parseInt(query.offset)) ? parseInt(query.offset) : 0;
            const limit = Number.isInteger(parseInt(query.limit)) ? parseInt(query.limit) : 10;
            delete query["offset"];
            delete query["limit"];
            const infos = await this._mongoHelper.getDataByOffsetAndLimit(
                this._mongoHelper.mongoDb.modVersion,
                query,
                { _id: 0 },
                {},
                offset,
                limit,
            );
            const count = await this._mongoHelper.countTable(
                this._mongoHelper.mongoDb.modVersion,
                query,
            );
            ctx.body = wrapResult(STATUS_CODE.OK, "", {
                data: { count, infos },
                status: 1,
                msg: "query version success",
            });
        } catch (e) {
            throw e;
        }
    };
}

@Injectable()
export class UpdateVersion implements BFChainGodEyes.RouteInterface {
    constructor(private _mongoHelper: MongoHelper) {}

    execute = async (ctx: KoaContext) => {
        const body = Object.assign({}, ctx.request.body);
        try {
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
            const res: any = await this._mongoHelper.updateByMyself(
                this._mongoHelper.mongoDb.modVersion,
                { id: body.id },
                { $set: updateData },
            );
            if (res.nModified !== 1) throw "update fail, please check id";
            ctx.body = wrapResult(STATUS_CODE.OK, "", {
                status: 1,
                msg: "update version success",
            });
        } catch (e) {
            throw e;
        }
    };
}

@Injectable()
export class DeleteVersion implements BFChainGodEyes.RouteInterface {
    constructor(private _mongoHelper: MongoHelper, private _baseUtil: BaseUtil) {}

    execute = async (ctx: KoaContext) => {
        const body = Object.assign({}, ctx.request.body);
        try {
            const res = await this._mongoHelper.findOneAndDeleteAsync(
                this._mongoHelper.mongoDb.modVersion,
                { id: body.id },
            );
            if (!res) throw "delete fail, please check id";

            const useDir = res.use === 1 ? "bfchain" : "upgrade";
            const fileDir = path.join(process.cwd(), "packages", res.os, useDir, res.version);
            this._baseUtil.deleteDir(fileDir);
            ctx.body = wrapResult(STATUS_CODE.OK, "", {
                status: 1,
                msg: "delete version success",
            });
        } catch (e) {
            throw e;
        }
    };
}
