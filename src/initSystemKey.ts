import * as fs from "fs";

const configPath = "/conf/ip-delegateSecret-conf.json";
const fullAppConfigPath = process.cwd() + configPath;
if (!fs.existsSync(fullAppConfigPath)) {
  throw new Error(`Mining machine config not exist, ${fullAppConfigPath}`);
}
const delegateConf: SystemTools.SystemConfig = require(fullAppConfigPath);

class InitSystemKey {
  constructor() {}
  async initSystemKey() {
    try {
      // 初始化密码
      delegateConf.systemKey = "Bfchain2020";

      fs.writeFileSync(
        fullAppConfigPath,
        JSON.stringify(delegateConf, null, 4)
      );
    }catch(e){
      console.log(e, `初始时密码失败`);
    }
  }
}

export const initSystemKey = new InitSystemKey();
