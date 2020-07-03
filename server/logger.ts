import * as fs from "fs";
import * as util from "util";
import * as path from "path";
import { baseUtil } from './helpers/utils'
import { LOG_ROOT_PATH } from "./common";

class Logger {
    constructor() {
        const logPath = LOG_ROOT_PATH
        if (!fs.existsSync(logPath)) {
            fs.mkdirSync(logPath);
        }
    }

    printLog(str: any, data?: any) {
        let _str = `${new Date().toLocaleString()}: ` + util.format(str);
        if (data) {
            _str += util.format(data);
        }
        console.log(_str);
        const now = new Date();
        const month = now.getMonth() + 1 >= 10 ? "" + (now.getMonth() + 1) : "0" + (now.getMonth() + 1);
        const dateString = `${now.getFullYear()}-${month}-${now.getDate()}`; /*  + new Date().toLocaleDateString().replace(/\//g, ""); */
        const logFile = path.join(LOG_ROOT_PATH,`${dateString}.log`);
        fs.writeFileSync(logFile, _str + "\n", {
            flag: "as+",
        });
    }

    debug(str: any) {
        this.printLog(str);
    }

    info(str: any) {
        this.printLog(str);
    }

    error(str: any) {
        this.printLog(str);
    }
}

export const logger = new Logger();
