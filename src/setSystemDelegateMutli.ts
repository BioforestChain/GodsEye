import * as fs from "fs";
import * as crypto from "crypto";
import * as io from "socket.io-client";
import { cryptoUtil } from "./helpers";
import { errorCode } from "./helpers/errorCode";

let success = 0;
let errorCount = 0;
const configPath = "/conf/ip-delegateSecret-conf.json";
const fullAppConfigPath = process.cwd() + configPath;
if (!fs.existsSync(fullAppConfigPath)) {
  throw new Error(`Mining machine config not exist, ${fullAppConfigPath}`);
}
const delegateConf: SystemTools.SystemConfig = require(fullAppConfigPath);
const systemDelegates = delegateConf.systemDelegates;
const systemKey = delegateConf.systemKey;
const port = delegateConf.port;

class SetSystemDelegateMulti {
  constructor() {}
  async setSystemDelegate() {
    for (const systemDelegate of systemDelegates) {
      this.sendDelegates(systemDelegate);
    }
  }

  async sendDelegates(systemDelegate: {
    ip: string;
    delegatesSecret: string[];
  }) {
    try {
      const ip = systemDelegate.ip;
      const delegatesSecret = systemDelegate.delegatesSecret;

      const url = `http://${ip}:${port}`;
      const wsHost = `${url}/systemChannel`;
      const socket = io.connect(wsHost, {
        transports: ["websocket"],
        reconnection: false,
        timeout: delegateConf.timeout
      });

      for (const delegateSecret of delegatesSecret) {
        const cryptoSecret = cryptoUtil.aes256Encrypt(
          delegateSecret,
          systemKey,
          1
        );
        const cryptoSystemKey = crypto
          .createHash("sha256")
          .update(systemKey, "utf8")
          .digest("hex");

        const data = {
          cryptoSecret,
          systemKey: cryptoSystemKey
        };

        const result = await this.socketEmit(socket, data, url);

        if (result) {
          console.log(
            `节点 ${ip}，受托人绑定完成，绑定数量 ${
              delegatesSecret.length
            } 共绑定成功${++success}`
          );
        }
      }
    } catch (e) {
      console.log(e, `失败: ${++errorCount}`);
    }
  }
  socketEmit(
    socket: SocketIOClient.Socket,
    data: {
      cryptoSecret: string;
      systemKey: string;
    },
    url: string
  ) {
    return new Promise((resolve, reject) => {
      socket.emit(
        "post/api/system/setSystemDelegateMutli",
        data,
        (result: any) => {
          if (typeof result.success === "boolean") {
            if (!result.success) {
              const codeArray = result.error.code.split("_");
              const code = codeArray[codeArray.length - 1];
              let codeMessage = errorCode[code];
              if (!codeMessage) codeMessage = "bing delegate error";
              console.log(
                `ip:${url} add system Deletegate bind false, error message =  ${codeMessage}`
              );
              resolve(false);
            } else {
              console.log(
                `ip:${url} add system Deletegate result =  ${result.success}`
              );
            }
          } else {
            console.log(result);
          }
        }
      );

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
export const setSystemDelegateMulti = new SetSystemDelegateMulti();
