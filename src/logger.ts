import * as fs from "fs";
import * as util from "util";
class Logger {
    constructor() {
        const path = process.cwd() + "/logs";
        if (!fs.existsSync(path)) {
            fs.mkdirSync(path);
        }
    }

    printLog(str: any, data?: any) {
        let _str = `${new Date().toLocaleString()}: ` + util.format(str);
        if (data) {
            _str += util.format(data);
        }
        console.log(_str);
        fs.writeFileSync(process.cwd() + "/logs/log.log", _str + "\n", {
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
