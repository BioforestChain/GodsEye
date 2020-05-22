import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE, API_PATH } from "../common";
import * as crypto from "crypto";
import { Injectable } from "@bfchain/util";
import { BaseApi } from "../api/baseApi";
import { configHelper } from "../helpers/config/configHelper";
import { logOpHelper } from "../helpers/logOpHelper";

/**
 * 设置节点管理员
 */
@Injectable()
export class SetNodeAdmin implements BFChainGodEyes.RouteInterface {
    constructor(private _baseApi: BaseApi) {}

    execute = async (ctx: KoaContext) => {
        const { data } = ctx.request.body;
        const promiseArr = [];
        for (const { addSecrets, delSecrets, ip } of data) {
            const socket = await this._baseApi.getSocket(ip);
            const systemKey = crypto
                .createHash("sha256")
                .update(configHelper.baseConfig.systemKey, "utf8")
                .digest("hex");
            for (const addSecret of addSecrets) {
                const data = {
                    systemKey,
                    systemAdminAddress: addSecret,
                };
                promiseArr.push(
                    this._baseApi.wsMgr.socketEmit(socket, API_PATH.ADD_SYSTEM_ADMIN, data, ip),
                );
            }
            for (const delSecret of delSecrets) {
                const data = {
                    systemKey,
                    systemAdminAddress: delSecret,
                };
                promiseArr.push(
                    this._baseApi.wsMgr.socketEmit(socket, API_PATH.DEL_SYSTEM_ADMIN, data, ip),
                );
            }
        }
        const returnArr = await Promise.all(promiseArr);
        const { respData } = this._baseApi.calcResult(returnArr, "设置管理员");
        logOpHelper.logOp(ctx, "设置节点管理员", respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}

/**
 * 获取节点管理员
 */
@Injectable()
export class GetNodeAdmin implements BFChainGodEyes.RouteInterface {
    constructor(private _baseApi: BaseApi) {}

    execute = async (ctx: KoaContext) => {
        const { ips } = ctx.request.body;
        const systemKey = crypto
            .createHash("sha256")
            .update(configHelper.baseConfig.systemKey, "utf8")
            .digest("hex");
        const promiseArr = [];
        const data = {
            systemKey,
        };
        for (const ip of ips) {
            const queryFunction = async () => {
                const socket = await this._baseApi.getSocket(ip);
                return await this._baseApi.wsMgr.socketEmit(
                    socket,
                    API_PATH.GET_SYSTEM_ADMIN,
                    data,
                    ip,
                );
            };
            promiseArr.push(queryFunction());
        }
        const returnArr = await Promise.all(promiseArr);
        const { respData } = this._baseApi.calcResult(returnArr, "获取管理员");
        logOpHelper.logOp(ctx, "获取节点管理员", respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
