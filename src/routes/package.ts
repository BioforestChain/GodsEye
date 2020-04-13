import { wrapResult, wrapMessage } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { GetPackageApi } from "../api/user/getPackageApi";
import { Injectable } from "@bfchain/util";
import * as fs from "fs";

/**
 * 获取版本信息
 */
@Injectable()
export class GetPackage implements BFChainGodEyes.RouteInterface {
    constructor(private __getPackage: GetPackageApi) {}

    execute = async (ctx: KoaContext) => {
        const query = ctx.request.query;
        try {
            const respData = await this.__getPackage.execute(query);
            //send file
            ctx.type = "application/x-zip-compressed";
            ctx.body = fs.createReadStream(respData);
        } catch (e) {
            ctx.body = wrapResult(STATUS_CODE.SERVER_ERR, e);
        }
    };
}
