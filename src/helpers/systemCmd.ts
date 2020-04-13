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

    private __willShutdown = false;
    /**
     * 在60秒后关机
     */
    shutDown(): string {
        if (this.__willShutdown === false) {
            this.__willShutdown = true;
            try {
                switch (platform) {
                    case "win32":
                        child_process.execSync(`shutdown -s -t 60`);
                        break;
                    case "linux":
                        child_process.execSync(`shutdown -h 1`);
                        break;
                    default:
                        throw new Error(`Unsupport platform ${platform}`);
                }
                return "GodEyes will shutDown in 60 seconds";
            } catch (e) {
                throw new Error(`shutDown failed. platform ${platform}`);
            }
        } else {
            return "You had already exec shutdown";
        }
    }

    /**
     * 取消关机计划
     */
    cancelShutDown(): string {
        if (this.__willShutdown === true) {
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
                return "Cancel shutDown success";
            } catch (e) {
                throw new Error(`cancelShutDown failed. platform ${platform}`);
            }
        } else {
            return "You don't exec shutdown yet";
        }
    }
}
