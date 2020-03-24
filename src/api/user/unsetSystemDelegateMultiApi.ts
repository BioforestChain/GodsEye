import * as crypto from "crypto";
import * as io from "socket.io-client";
import { BaseApi } from "../baseApi";
import { cryptoUtil } from "../../helpers/cryptoUtil";
import { errorCode } from "../../helpers/errorCode";

class UnsetSystemDelegateMulti extends BaseApi {
    constructor() {
        super();
    }
    async unsetSystemDelegate(): Promise<string> {
        this.loadConfig();
        const promises = [];
        for (const ip in this._delegateConf) {
            promises.push(this.sendDelegates(ip, this._delegateConf[ip]));
        }
        await Promise.all(promises);
        return `受托人解绑成功${this._success}个，失败${this._errorCount}个`;
    }

    async sendDelegates(ip: string, delegatesSecret: string[]) {
        try {
            const url = `http://${ip}:${this._baseConfig.port}`;
            const wsHost = `${url}/systemChannel`;
            const socket = io.connect(wsHost, {
                transports: ["websocket"],
                reconnection: false,
                timeout: this._baseConfig.timeout,
            });

            for (const delegateSecret of delegatesSecret) {
                const cryptoSecret = cryptoUtil.aes256Encrypt(
                    delegateSecret,
                    this._baseConfig.systemKey,
                    1,
                );
                const cryptoSystemKey = crypto
                    .createHash("sha256")
                    .update(this._baseConfig.systemKey, "utf8")
                    .digest("hex");

                const data = {
                    cryptoSecret,
                    systemKey: cryptoSystemKey,
                };

                const result = await this.socketEmit(socket, data, url);
                if (result) {
                    console.log(
                        `节点 ${ip}，受托人解绑完成，解绑数量 ${
                            delegatesSecret.length
                        } 共解绑成功${++this._success}`,
                    );
                } else {
                    console.log(`失败: ${++this._errorCount}`);
                }
            }
        } catch (e) {
            console.log(e, `失败: ${++this._errorCount}`);
        }
    }
    socketEmit(
        socket: SocketIOClient.Socket,
        data: {
            cryptoSecret: string;
            systemKey: string;
        },
        url: string,
    ) {
        return new Promise((resolve, reject) => {
            socket.emit("post/api/system/unsetSystemDelegateMutli", data, (result: any) => {
                if (!result.success) {
                    const codeArray = result.error.code.split("_");
                    const code = codeArray[codeArray.length - 1];
                    let codeMessage = errorCode[code];
                    if (!codeMessage) codeMessage = "unbing delegate error";
                    console.log(
                        `${url} unset system Deletegate bind false, error message =  ${codeMessage}`,
                    );
                    resolve(false);
                } else {
                    console.log(`${url} unset system Deletegate result =  ${result.success}`);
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
export const unsetSystemDelegateApi = new UnsetSystemDelegateMulti();
