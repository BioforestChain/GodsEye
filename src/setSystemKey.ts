import * as fs from "fs";
import * as crypto from "crypto";
import * as io from "socket.io-client";
import { errorCode } from "./helpers/errorCode";

const configPath = "/conf/ip-delegateSecret-conf.json";
const fullAppConfigPath = process.cwd() + configPath;
if (!fs.existsSync(fullAppConfigPath)) {
  throw new Error(`Mining machine config not exist, ${fullAppConfigPath}`);
}
const delegateConf: SystemTools.SystemConfig = require(fullAppConfigPath);
const systemDelegates = delegateConf.systemDelegates;
const systemKey = delegateConf.systemKey;
const systemKeyNew = delegateConf.systemKeyNew;
const port = delegateConf.port;
let success = 0;
let errorCount = 0;
class SetSystemKey {
  constructor() {}
  async setSystemKey() {
    if (systemKey === systemKeyNew) {
      console.log(`新旧密码一致，无法设置密码`);
      return;
    }

    for (const systemDelegate of systemDelegates) {
      this.sendSystemKey(systemDelegate);
    }
  }

  async sendSystemKey(systemDelegate: {
    ip: string;
    delegatesSecret: string[];
  }) {
    try {
      const ip = systemDelegate.ip;

      const url = `http://${ip}:${port}`;
      const wsHost = `${url}/systemChannel`;
      const socket = io.connect(wsHost, {
        transports: ["websocket"],
        reconnection: false,
        timeout: delegateConf.timeout
      });

      const systemKeyOld = crypto
        .createHash("sha256")
        .update(systemKey, "utf8")
        .digest("hex");

      const data = {
        systemKeyOld: systemKeyOld,
        systemKeyNew: systemKeyNew
      };

      const result = await this.socketEmit(socket, data, url);

      if (result){
          delegateConf.systemKey = delegateConf.systemKeyNew;

        fs.writeFileSync(
          fullAppConfigPath,
          JSON.stringify(delegateConf, null, 4)
        );

        console.log(`节点 ${ip}，受托人设置密码成功 共绑定成功${++success}`);
      }
      
    } catch (e) {
      console.log(e, `失败: ${++errorCount}`);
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
          if(!codeMessage) codeMessage = "set system key error"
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

export const setSystemKey = new SetSystemKey();
