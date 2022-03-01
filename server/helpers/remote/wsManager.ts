import * as io from "socket.io-client";
import { Injectable } from "@bfchain/util";
import { configHelper } from "../config/configHelper";
import { logger } from "../../logger";

/**Websocket管理器 */
@Injectable()
export class WsManager {
    private _sockets = new Map<string, SocketIOClient.Socket>();
    /**网络配置 */
    constructor() {}

    /**连接池大小限制 */
    private __poolSizeLimit = 2000;

    /**
     * 初始化 socket 连接
     *
     * @param url 完整地址
     * @return 连接成功的socket
     */
    private async _init(url: string, upgradePort?: number) {
        return new Promise<SocketIOClient.Socket>((resolve, reject) => {
            const uri = upgradePort === undefined ? `${url}/systemChannel` : url;
            const socket = io.connect(uri, {
                transports: ["websocket"],
                reconnection: false,
                timeout: configHelper.baseConfig.timeout,
                forceNew: true,
            });
            this._sockets.set(url, socket);
            socket.on("connect", () => {
                logger.info(`connected to ${url} `);
                return resolve(socket);
            });
            socket.on("connect_error", (data: any) => {
                this._disconnect(url);
                return reject(new Error(`${url} connect_error`));
            });
            socket.on("connect_timeout", (data: any) => {
                this._disconnect(url);
                return reject(new Error(`${url} connect_timeout`));
            });
            socket.on("reconnect_attempt", (data: any) => {
                return reject(new Error(`${url} reconnect_attempt`));
            });
            socket.on("reconnect_error", (data: any) => {
                this._disconnect(url);
                return reject(new Error(`${url} reconnect_error`));
            });
            socket.on("error", (data: any) => {
                this._disconnect(url);
                return reject(new Error(`${url} error with`));
            });
            socket.on("close", (data: any) => {
                this._disconnect(url);
                return reject(new Error(`${url} close with`));
            });
            socket.on("disconnect", () => {
                this._disconnect(url);
                return reject(new Error(`url ${url} disconnected `));
            });
        });
    }

    /**
     * 获取 socket 连接
     *
     * @param hostname 目标hostname
     * @return 连接成功的socket
     */
    async getSocket(hostname: string, port: number): Promise<SocketIOClient.Socket> {
        const url = `http://${hostname}:${port}`;
        let socket = this._sockets.get(url);
        if (!socket) {
            //对连接池的连接数量进行管理
            if (this._sockets.size === this.__poolSizeLimit) {
                const deleteKey = [...this._sockets.keys()][0];
                this._sockets.delete(deleteKey);
            }
            socket = await this._init(url);
        }
        return socket;
    }

    async getUpgradeSocket(hostname: string, upgradePort: number): Promise<SocketIOClient.Socket> {
        const url = `http://${hostname}:${upgradePort}`;
        let socket = this._sockets.get(url);
        if (!socket) {
            //对连接池的连接数量进行管理
            if (this._sockets.size === this.__poolSizeLimit) {
                const deleteKey = [...this._sockets.keys()][0];
                this._sockets.delete(deleteKey);
            }
            socket = await this._init(url, upgradePort);
        }
        return socket;
    }

    /**
     * 发出事件
     *
     * @param socket
     * @param path 事件path
     * @param data 事件参数
     * @param hostname 目标hostname
     * @return ReturnParamsType
     */
    socketEmit(socket: SocketIOClient.Socket, path: string, data: any, hostname: string, port: number) {
        return new Promise<BFChainGodEyes.ApiReturnType>((resolve, reject) => {
            const url = `http://${hostname}:${port}`;
            const timeout = setTimeout(() => {
                this._disconnect(url);
                reject(new Error(`${url} timeout`));
            }, configHelper.baseConfig.timeout);
            socket.emit(path, data, (result: any) => {
                if (!result.success) {
                    clearTimeout(timeout);
                    return resolve({ success: false, hostname, port, data: result.error, message: result.error.message, arg: data });
                }
                delete result.success;
                clearTimeout(timeout);
                const r = result.result ? result.result : result;
                return resolve({ success: true, hostname, port, data: r, message: "success", arg: data });
            });
            socket.on("error", (data: any) => {
                clearTimeout(timeout);
                return reject(new Error(`${url} error`));
            });
            socket.on("close", (data: any) => {
                clearTimeout(timeout);
                return reject(new Error(`${url} close`));
            });
            socket.on("disconnect", () => {
                this._disconnect(url);
                clearTimeout(timeout);
                return reject(new Error(`url ${url} disconnected `));
            });
        });
    }

    /**
     * socket被动断开
     *
     * @param url 完整地址
     */
    private _disconnect(url: string) {
        const socket = this._sockets.get(url);
        if (socket) {
            this._sockets.delete(url);
            socket.disconnect();
        }
    }

    /**
     * socket主动断开
     *
     * @param url 完整地址
     */
    close(url: string) {
        const socket = this._sockets.get(url);
        if (socket) {
            this._sockets.delete(url);
            socket.close();
        }
    }
}
