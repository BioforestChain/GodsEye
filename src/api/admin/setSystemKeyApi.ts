import * as fs from "fs";
import * as crypto from "crypto";
import * as io from "socket.io-client";
import { BaseApi } from "../baseApi";

class SetSystemKey extends BaseApi {
    constructor() {
        super();
    }

    async setSystemKey(systemKey: string, systemKeyNew: string): Promise<string> {
        this.loadConfig();
        if (systemKey !== this._baseConfig.systemKey) {
            return `旧密码错误`;
        }
        if (systemKey === systemKeyNew) {
            return `新旧密码一致，无法设置密码`;
        }
        const promises = [];
        for (const ip in this._delegateConf) {
            promises.push(this.sendSystemKey(ip, systemKeyNew));
        }
        const result = await Promise.all(promises);
        let _success = 0;
        let _errorCount = 0;
        result.map(v => {
            if (v.success === true) {
                _success++;
            } else {
                _errorCount++;
                console.log(`受托人设置密码失败 ${v.ip} `, v.error);
            }
        });
        // TODO 这里需要考虑是否全部正确才去修改配置文件
        if (promises.length === _success) {
            this._baseConfig.systemKey = systemKeyNew;
            fs.writeFileSync(this._baseConfigPath, JSON.stringify(this._baseConfig, null, 4));
        }
        return `受托人设置密码成功${_success}个，失败${_errorCount}个`;
    }

    async sendSystemKey(ip: string, systemKeyNew: string) {
        // 这里的socket对象应该有一个地方进行管理，而不是每次调用都去建立一次连接。
        const url = `http://${ip}:${this._baseConfig.port}`;
        const wsHost = `${url}/systemChannel`;
        const socket = io.connect(wsHost, {
            transports: ["websocket"],
            reconnection: false,
            timeout: this._baseConfig.timeout,
        });

        const systemKeyOld = crypto
            .createHash("sha256")
            .update(this._baseConfig.systemKey, "utf8")
            .digest("hex");

        const data = {
            systemKeyOld: systemKeyOld,
            systemKeyNew: systemKeyNew,
        };

        const result = await this.socketEmit(socket, data, url);
        return Object.assign(result, { ip });
    }

    socketEmit(
        socket: SocketIOClient.Socket,
        data: {
            systemKeyOld: string;
            systemKeyNew: string;
        },
        url: string,
    ) {
        return new Promise<SystemTools.ReturnParamsType>((resolve, reject) => {
            socket.emit("post/api/system/setSystemKey", data, (result: any) => {
                resolve(result);
            });

            socket.on("connect", () => {
                console.log(`connected to ${url} `);
            });

            socket.on("connect_error", (data: any) => {
                return reject(`${url} connect_error with data=${data}`);
            });

            socket.on("connect_timeout", (data: any) => {
                return reject(`${url} connect_timeout with data=${data}`);
            });

            socket.on("reconnect_attempt", (data: any) => {
                return reject(`${url} reconnect_attempt with data=${data}`);
            });

            socket.on("reconnect_error", (data: any) => {
                return reject(`${url} reconnect_error with data=${data}`);
            });

            socket.on("error", (data: any) => {
                return reject(`${url} error with data=${data}`);
            });

            socket.on("disconnect", () => {
                return reject(`url ${url} disconnected `);
            });
        });
    }
}

export const setSystemKeyApi = new SetSystemKey();
