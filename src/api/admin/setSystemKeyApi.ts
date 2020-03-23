import * as fs from "fs";
import * as util from "util";
import * as crypto from "crypto";
import * as io from "socket.io-client";
import { BaseApi } from "../baseApi";
import { errorCode } from "../../helpers/errorCode";


const configPath = "/conf/ip-delegateSecret-conf.json";
const fullAppConfigPath = process.cwd() + configPath;
if (!fs.existsSync(fullAppConfigPath)) {
    throw new Error(`Mining machine config not exist, ${fullAppConfigPath}`);
}

class SetSystemKey extends BaseApi {
    constructor() {
        super(fullAppConfigPath);
    }

    async setSystemKey(systemKey: string, systemKeyNew: string): Promise<string> {
        this.loadConfig();
        if (systemKey !== this._delegateConf.systemKey) {
            return `旧密码错误`;
        }
        if (systemKey === systemKeyNew) {
            return `新旧密码一致，无法设置密码`;
        }
        const promises = [];
        for (const systemDelegate of this._delegateConf.systemDelegates) {
            promises.push(this.sendSystemKey(systemDelegate, systemKeyNew));
        }
        await Promise.all(promises);
        this._delegateConf.systemKey = systemKeyNew;
        fs.writeFileSync(
            fullAppConfigPath,
            JSON.stringify(this._delegateConf, null, 4)
        );
        return `受托人设置密码成功${this._success}个，失败${this._errorCount}个`;
    }

    async sendSystemKey(systemDelegate: {
        ip: string;
        delegatesSecret: string[];
    }, systemKeyNew: string) {
        try {
            const ip = systemDelegate.ip;

            const url = `http://${ip}:${this._baseConfig.port}`;
            const wsHost = `${url}/systemChannel`;
            const socket = io.connect(wsHost, {
                transports: ["websocket"],
                reconnection: false,
                timeout: this._baseConfig.timeout
            });

            const systemKeyOld = crypto
                .createHash("sha256")
                .update(this._delegateConf.systemKey, "utf8")
                .digest("hex");

            const data = {
                systemKeyOld: systemKeyOld,
                systemKeyNew: systemKeyNew
            };

            const result = await this.socketEmit(socket, data, url);
            if (result) {
                console.log(`节点 ${ip}，受托人设置密码成功 共绑定成功${++this._success}`);
            }
            else{
                console.log(`失败: ${++this._errorCount}`);
            }
        } catch (e) {
            console.log(e, `失败: ${++this._errorCount}`);
        }
    }

    socketEmit(
        socket: SocketIOClient.Socket,
        data: {
            systemKeyOld: string;
            systemKeyNew: string;
        },
        url: string
    ) {
        return new Promise((resolve, reject) => {
            socket.emit("post/api/system/setSystemKey", data, (result: any) => {
                if (typeof result.success === "boolean") {
                    console.log(`ip:${url} set system key restult =  ${result.success}`);
                } else {
                    console.log(result);
                }
                if (!result.success) {
                    const codeArray = result.error.code.split("_");
                    const code = codeArray[codeArray.length - 1];
                    let codeMessage = errorCode[code];
                    if (!codeMessage) codeMessage = "set system key error"
                    console.log(
                        `${url} set system key result false, error message =  ${codeMessage}`
                    );
                    resolve(false);
                } else {
                    console.log(
                        `${url} set system key result =  ${result.success}`
                    );
                    resolve(true);
                }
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
