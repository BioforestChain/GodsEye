import * as io from "socket.io-client";
import * as fs from "fs";
import { Injectable } from "@bfchain/util";
import { ConfigHelper } from "./config/configHelper";
import { logger } from "../logger";

/**Websocket管理器 */
@Injectable()
export class WsManager {
    private _sockets = new Map<string, SocketIOClient.Socket>();
    /**网络配置 */
    private baseConfig = this.configHelper.baseConfig;
    constructor(public configHelper: ConfigHelper) {}

    /**
     * 初始化 socket 连接
     *
     * @param url 完整地址
     * @return 连接成功的socket
     */
    async init(url: string) {
        return new Promise<SocketIOClient.Socket>((resolve, reject) => {
            const wsHost = `${url}/systemChannel`;
            const socket = io.connect(wsHost, {
                transports: ["websocket"],
                reconnection: false,
                timeout: this.baseConfig.timeout,
            });
            socket.on("connect", () => {
                logger.printLog(`connected to ${url} `);
                return resolve(socket);
            });
            socket.on("connect_error", (data: any) => {
                return reject(new Error(`${url} connect_error with data=${data}`));
            });
            socket.on("connect_timeout", (data: any) => {
                return reject(new Error(`${url} connect_timeout with data=${data}`));
            });
            socket.on("reconnect_attempt", (data: any) => {
                return reject(new Error(`${url} reconnect_attempt with data=${data}`));
            });
            socket.on("reconnect_error", (data: any) => {
                return reject(new Error(`${url} reconnect_error with data=${data}`));
            });
            socket.on("error", (data: any) => {
                return reject(new Error(`${url} error with data=${data}`));
            });
            socket.on("close", (data: any) => {
                return reject(new Error(`${url} close with data=${data}`));
            });
            socket.on("disconnect", () => {
                this.disconnect(url);
                return reject(new Error(`url ${url} disconnected `));
            });
        });
    }

    /**
     * 获取 socket 连接
     *
     * @param ip 目标ip
     * @return 连接成功的socket
     */
    async getSocket(ip: string): Promise<SocketIOClient.Socket> {
        const url = `http://${ip}:${this.baseConfig.ports.blockChainPort}`;
        let socket = this._sockets.get(url);
        if (!socket) {
            socket = await this.init(url);
            this._sockets.set(url, socket);
        }
        return socket;
    }

    /**
     * 发出事件
     *
     * @param socket
     * @param path 事件path
     * @param data 事件参数
     * @param ip 目标ip
     * @return ReturnParamsType
     */
    socketEmit(socket: SocketIOClient.Socket, path: string, data: any, ip: string) {
        const url = `http://${ip}:${this.baseConfig.ports.blockChainPort}`;
        return new Promise<BFChainGodEyes.ApiReturnType>((resolve, reject) => {
            socket.emit(path, data, (result: any) => {
                if (!result.success) {
                    return resolve(Object.assign(result, { ip }));
                }
                delete result.success;
                resolve({ success: true, ip: ip, result: result });
            });
            socket.on("error", (data: any) => {
                return reject(new Error(`${url} error with data=${data}`));
            });
            socket.on("close", (data: any) => {
                return reject(new Error(`${url} close with data=${data}`));
            });
            socket.on("disconnect", () => {
                this.disconnect(url);
                return reject(new Error(`url ${url} disconnected `));
            });
        });
    }

    /**
     * socket被动断开
     *
     * @param url 完整地址
     */
    disconnect(url: string) {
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
