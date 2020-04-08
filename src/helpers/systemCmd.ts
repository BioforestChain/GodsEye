import { Injectable } from "@bfchain/util";
import * as child_process from "child_process";
import * as os from "os";
const platform = os.platform();

/**
 * 调用系统命令
 */
@Injectable()
export class SystemCmd {
    constructor() {}

    /**
     * 在60秒后关机
     */
    shutDown() {
        try {
            switch (platform) {
                case "win32":
                    child_process.execSync(`shutdown -s -t 60`);
                    break;
                case "linux":
                    child_process.execSync(`shutdown -r 1`);
                    break;
                default:
                    throw new Error(`Unsupport platform ${platform}`);
            }
        } catch (e) {
            throw new Error(`shutDown failed. platform ${platform}`);
        }
    }

    /**
     * 取消关机计划
     */
    cancelShutDown() {
        try {
            switch (platform) {
                case "win32":
                    child_process.execSync(`shutdown -a`);
                    break;
                case "linux":
                    child_process.execSync(`shutdown -c`);
                    break;
                default:
                    throw new Error(`Unsupport platform ${platform}`);
            }
        } catch (e) {
            throw new Error(`cancelShutDown failed. platform ${platform}`);
        }
    }
}
