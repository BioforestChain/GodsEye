import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../common";
import { Injectable, bindThis } from "@bfchain/util";
import { MongoHelper } from "../helpers/mongoHelpers/mongoHelper";
import { configHelper } from "../helpers/config/configHelper";

@Injectable()
export class NodeInfo {
    constructor(private _mongoHelper: MongoHelper) {}

    /**
     * 新增节点信息
     */
    @bindThis
    async insertNodeInfo(ctx: KoaContext) {
        ctx.request.body.data.forEach((element: any) => {
            element.netType = configHelper.netType;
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
    }
    @bindThis
    async updateNodeInfo(ctx: KoaContext) {
        const data = ctx.request.body;
        delete data.newInfo["netType"];
        const res: any = await this._mongoHelper.upsertByMyself(
            this._mongoHelper.mongoDb.modNode,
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
    }
    @bindThis
    async deleteNodeInfo(ctx: KoaContext) {
        const filters = Object.assign({}, ctx.request.body);
        filters.netType = configHelper.netType;
        const res = await this._mongoHelper.findOneAndDeleteAsync(
            this._mongoHelper.mongoDb.modNode,
            filters,
        );
        if (!res) throw "delete fail, please check condition";
        ctx.body = wrapResult(STATUS_CODE.OK, "", {
            status: 1,
            msg: "delete nodeInfo success",
        });
    }
}
