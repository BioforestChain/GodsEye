import * as fs from "fs";
import { Injectable, Inject } from "@bfchain/util";
import { WsManager } from "../helpers/wsManager";
import { utils } from "../helpers/utils";
import { ConfigHelper } from "../helpers/config/configHelper";
import { logger } from "../logger";
import { BaseUtil } from "../helpers/baseUtil";

@Injectable()
export class BaseApi {
    @Inject(ConfigHelper)
    protected configHelper!: ConfigHelper;
    @Inject(WsManager)
    protected __wsMgr!: WsManager;
    @Inject(BaseUtil)
    protected baseUtil!: BaseUtil;
    /**基础配置路径 */
    protected _baseConfigPath: string = this.configHelper.baseConfigPath;
    /**身份与ip配置路径 */
    protected _delegateConfigPath: string = this.configHelper.ip_secret_ConfigPath;
    /**基础配置 */
    protected _baseConfig: BFChainGodEyes.BaseConfig = this.configHelper.baseConfig;
    /**身份与ip配置 */
    protected _delegateConf: BFChainGodEyes.DelegateIpConfig;
    constructor() {
        if (!fs.existsSync(this._delegateConfigPath)) {
            throw new Error(`You don't have delegate config, ${this._delegateConfigPath}`);
        }
        this._delegateConf = require(this._delegateConfigPath);
    }

    /**
     * 加载配置文件
     *
     * 在调用每个命令前调用，配置文件会随时被更改，保证内存与文件的一致
     */
    loadConfig() {
        this.baseUtil.initIpAdnSecret();
        if (!fs.existsSync(this._delegateConfigPath)) {
            throw new Error(`Mining machine config not exist, ${this._delegateConfigPath}`);
        }
        const str = fs.readFileSync(this._delegateConfigPath).toString();
        try {
            const conf = JSON.parse(str);
            this._delegateConf = conf;
        } catch (error) {
            logger.printLog(error);
            throw new Error(`解析 ${this._delegateConfigPath} 文件时有误`);
        }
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

    get wsMgr() {
        return this.__wsMgr;
    }

    /**
     * 统计命令返回
     *
     * @param returnArr 所有从节点返回的内容
     * @param type 命令类型
     * @return 成功数量，失败数量，返回给客户端的内容
     */
    calcResult(
        returnArr: BFChainGodEyes.ApiReturnType[],
        type: string,
        slicen = true,
    ): {
        success: number;
        errorCount: number;
        respData: BFChainGodEyes.ApiRetData;
    } {
        let succNum = 0;
        let failNum = 0;
        let succInfo: any[] = [];
        let failInfo: BFChainGodEyes.FailInfoType[] = [];
        returnArr.map(value => {
            if (value.success === true) {
                succNum++;
                succInfo.push(Object.assign(value.result, { ip: value.ip }));
                if (slicen) {
                    logger.printLog(`${type}成功 `, value.result);
                }
            } else {
                failNum++;
                let error: BFChainGodEyes.FailInfoType;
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
                if (slicen) {
                    logger.printLog(`${type}失败 `, error);
                }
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
