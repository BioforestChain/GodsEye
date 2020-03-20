const inquirer = require("inquirer");
const {
  setSystemKey,
  initIpAndSecret,
  setSystemDelegateMulti,
  unsetSystemDelegateMulti,
  initSystemKey
} = require("./build/src");
(async () => {
  const CMD_1 = "绑定受托人";
  const CMD_2 = "解绑受托人";
  const CMD_3 = "设置矿机密码";
  const CMD_4 = "初始化配置文件";
  const CMD_5 = "初始化矿机密码";
  const options = [
    {
      type: "list",
      name: "cmd",
      message: "请选择操作",
      choices: [CMD_1, CMD_2, CMD_3, CMD_4,CMD_5]
    }
  ];
  const inquirerFunc = async () => {
    try {
      const answer = await inquirer.prompt(options);
      if (answer.cmd) {
        switch (answer.cmd) {
          case CMD_1:
            await setSystemDelegateMulti.setSystemDelegate();
            break;
          case CMD_2:
            await unsetSystemDelegateMulti.unsetSystemDelegate();
            break;
          case CMD_3:
            await setSystemKey.setSystemKey();
            break;
          case CMD_4:
            await initIpAndSecret.initIpAdnSecret();
            break;
          case CMD_5:
            await initSystemKey.initSystemKey();
            break;
          default:
            console.log(`error cmd ${answer.cmd}`);
            break;
        }
      }
    } catch (e) {
      console.error(e);
    }
  };
  await inquirerFunc();
})();
