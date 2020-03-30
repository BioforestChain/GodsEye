import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import * as path from "path";
import { Injectable } from "@bfchain/util";

const allApi = require(path.join(process.cwd(), "/conf/api.json"));

/**
 * 获取帮助页面
 */
@Injectable()
export class Help implements BFChainGodEyes.RouteInterface {
    constructor() {}

    execute = async (ctx: KoaContext) => {
        ctx.body = wrapResult(STATUS_CODE.OK, "", { status: 1, allApi: allApi });
    };
}
