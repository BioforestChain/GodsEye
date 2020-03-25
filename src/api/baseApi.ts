import * as fs from "fs";
import { baseUtil } from "../helpers/baseUtil";
import { Injectable, Inject } from "@bfchain/util";
import { WsManager } from "../helpers/wsManager";
import { utils } from "../helpers/utils";

@Injectable()
export class BaseApi {
    // @Inject("wsManager")
    // protected __wsMgr!: import("../helpers/wsManager").WsManager;
    /**基础配置路径 */
    protected _baseConfigPath: string = process.cwd() + "/conf/baseConfig.json";
    /**受托人与ip配置路径 */
    protected _delegateConfigPath: string = process.cwd() + "/conf/ip-delegate.json";
    /**基础配置 */
    protected _baseConfig: SystemTools.BaseConfig;
    /**受托人与ip配置 */
    protected _delegateConf: SystemTools.DelegateIpConfig;
    constructor(protected __wsMgr: WsManager) {
        if (!fs.existsSync(this._baseConfigPath)) {
            throw new Error(`You don't have base config, ${this._baseConfigPath}`);
        }
        if (!fs.existsSync(this._delegateConfigPath)) {
            throw new Error(`You don't have delegate config, ${this._delegateConfigPath}`);
        }
        this._baseConfig = require(this._baseConfigPath);
        this._delegateConf = require(this._delegateConfigPath);
    }

    /**
     * 加载配置文件
     *
     * 在调用每个命令前调用，配置文件会随时被更改，保证内存与文件的一致
     */
    loadConfig() {
        baseUtil.initIpAdnSecret();
        if (!fs.existsSync(this._delegateConfigPath)) {
            throw new Error(`Mining machine config not exist, ${this._delegateConfigPath}`);
        }
        this._delegateConf = require(this._delegateConfigPath);
    }

    /**
     * 获取 socket 连接
     *
     * @param ip 目标ip
     * @return 连接成功的socket
     */
    async getSocket(ip: string): Promise<SocketIOClient.Socket> {
        return this.__wsMgr.getSocket(ip);
    }

    /**
     * 统计命令返回
     *
     * @param returnArr 所有从节点返回的内容
     * @param type 命令类型
     * @return 成功数量，失败数量，返回给客户端的内容}
     */
    calcResult(
        returnArr: SystemTools.ReturnParamsType[],
        type: string,
    ): {
        success: number;
        errorCount: number;
        respData: SystemTools.ApiRetData;
    } {
        let succNum = 0;
        let failNum = 0;
        let succInfo: any[] = [];
        let failInfo: SystemTools.ReturnFailType[] = [];
        returnArr.map(v => {
            if (v.success === true) {
                succNum++;
                succInfo.push(v.result);
                console.log(`${type}成功 ${v.ip} `, v.result);
            } else {
                failNum++;
                let error: SystemTools.ReturnFailType;
                if (v.error instanceof Error) {
                    error = { message: v.error.message, stack: v.error.stack };
                } else {
                    error = {
                        uuid: v.error.uuid,
                        code: utils.getErrorString(v.error.code),
                    };
                }
                failInfo.push(error);
                console.log(`${type}失败 ${v.ip} `, error);
            }
        });
        return {
            success: succNum,
            errorCount: failNum,
            respData: {
                status: 1,
                msg: `${type}成功${succNum}个，失败${failNum}个`,
                succInfo: succInfo,
                failInfo: failInfo,
            },
        };
    }
}
