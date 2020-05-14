import { wrapResult, wrapMessage } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { logger } from "../logger";
import { MongoHelper } from "../helpers/mongoHelpers/mongoHelper";
import { BaseUtil } from "../helpers/baseUtil";
import { ConfigHelper } from "../helpers/config/configHelper";

/**
 * 新增节点信息
 */
@Injectable()
export class InsertNodeInfo implements BFChainGodEyes.RouteInterface {
    constructor(private _mongoHelper: MongoHelper, private _configHelper: ConfigHelper) {}

    execute = async (ctx: KoaContext) => {
        ctx.request.body.data.forEach((element: any) => {
            element.netType = this._configHelper.netType;
        });
        await this._mongoHelper.insertData(
            this._mongoHelper.mongoDb.modNode,
            ctx.request.body.data,
            {},
        );
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "insert nodeInfo success",
        });
    };
}

@Injectable()
export class UpdateNodeInfo implements BFChainGodEyes.RouteInterface {
    constructor(private _mongoHelper: MongoHelper, private _configHelper: ConfigHelper) {}

    execute = async (ctx: KoaContext) => {
        const data = ctx.request.body;
        delete data.newInfo["netType"];
        const res: any = await this._mongoHelper.upsertByMyself(
            this._mongoHelper.mongoDb.modNode,
            { ip: data.ip, netType: this._configHelper.netType },
            data.newInfo,
        );
        if (res.nModified !== 1) throw "update fail, please check condition";
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "update nodeInfo success",
        });
    };
}

@Injectable()
export class QueryNodeInfo implements BFChainGodEyes.RouteInterface {
    constructor(private _mongoHelper: MongoHelper, private _configHelper: ConfigHelper) {}

    execute = async (ctx: KoaContext) => {
        const query = Object.assign({}, ctx.request.query);
        const offset = Number.isInteger(parseInt(query.offset)) ? parseInt(query.offset) : 0;
        const limit = Number.isInteger(parseInt(query.limit)) ? parseInt(query.limit) : 10;
        query.netType = this._configHelper.netType;
        const infos = await this._mongoHelper.getDataByOffsetAndLimit(
            this._mongoHelper.mongoDb.modNode,
            query,
            { _id: 0 },
            {},
            offset,
            limit,
        );
        const count = await this._mongoHelper.countTable(this._mongoHelper.mongoDb.modNode, query);
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "query nodeInfo success",
            data: { infos, count },
        });
    };
}

@Injectable()
export class DeleteNodeInfo implements BFChainGodEyes.RouteInterface {
    constructor(private _mongoHelper: MongoHelper, private _configHelper: ConfigHelper) {}

    execute = async (ctx: KoaContext) => {
        const filters = Object.assign({}, ctx.request.body);
        filters.netType = this._configHelper.netType;
        const res = await this._mongoHelper.findOneAndDeleteAsync(
            this._mongoHelper.mongoDb.modNode,
            filters,
        );
        if (!res) throw "delete fail, please check condition";
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "delete nodeInfo success",
        });
    };
}
