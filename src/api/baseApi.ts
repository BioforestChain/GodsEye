import * as fs from "fs";
import { baseUtil } from "../helpers/baseUtil";
import { Injectable, Inject } from "@bfchain/util";
import { WsManager } from "../helpers/wsManager";
import { utils } from "../helpers/utils";

@Injectable()
export class BaseApi {
    @Inject(WsManager)
    protected __wsMgr!: WsManager;
    /**基础配置路径 */
    protected _baseConfigPath: string = process.cwd() + "/conf/baseConfig.json";
    /**受托人与ip配置路径 */
    protected _delegateConfigPath: string = process.cwd() + "/conf/ip-delegate.json";
    /**基础配置 */
    protected _baseConfig: BaseConfig;
    /**受托人与ip配置 */
    protected _delegateConf: DelegateIpConfig;
    constructor() {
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
     * @return 成功数量，失败数量，返回给客户端的内容
     */
    calcResult(
        returnArr: ApiReturnType[],
        type: string,
    ): {
        success: number;
        errorCount: number;
        respData: ApiRetData;
    } {
        let succNum = 0;
        let failNum = 0;
        let succInfo: any[] = [];
        let failInfo: FailInfoType[] = [];
        returnArr.map(value => {
            if (value.success === true) {
                succNum++;
                succInfo.push(Object.assign(value.result, { ip: value.ip }));
                console.log(`${type}成功 `, value.result);
            } else {
                failNum++;
                let error: FailInfoType;
                if (value.error instanceof Error) {
                    error = { ip: value.ip, message: value.error.message };
                } else {
                    error = {
                        ip: value.ip,
                        uuid: value.error.uuid,
                        code: value.error.code,
                        message: utils.getErrorString(value.error.code),
                    };
                }
                failInfo.push(error);
                console.log(`${type}失败 `, error);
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
