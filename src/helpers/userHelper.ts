import { MongoHelper } from "./mongoHelpers/mongoHelper";
import { Injectable } from "@bfchain/util";
import { configHelper } from "./config/configHelper";
import crypto from "crypto";
const DEFAULT_SECRET = "BfchainGodEyes";

@Injectable()
export class UserHelper {
    constructor(private _mongoHelper: MongoHelper) {}

    /**把配置中的用户插入到数据库,重复的可能会报错,但是问题不大 */
    async insertUserFromConfig() {
        const configUsers = configHelper.baseConfig.userInfo;
        if (configUsers && configUsers instanceof Array && configUsers.length) {
            const insertUsers = configUsers.map(x => {
                const hash = crypto.createHash("sha256");
                hash.update(x.password);
                x.password = hash.digest("hex");
                return x;
            });
            await this._mongoHelper.insertData(this._mongoHelper.mongoDb.modUser, configUsers, {
                /**失败一个也不影响其他记录的保存 */ ordered: false,
            });
        }
    }

    async checkUser(checkUser: { user: string; password: string }) {
        if (
            !checkUser ||
            typeof checkUser.user !== "string" ||
            typeof checkUser.password !== "string"
        ) {
            throw "checkuser formal error";
        }
        const hash = crypto.createHash("sha256");
        hash.update(checkUser.password);
        checkUser.password = hash.digest("hex");
        const userInDB = await this._mongoHelper.findOne(
            this._mongoHelper.mongoDb.modUser,
            checkUser,
        );
        if (!userInDB) throw "user validation failed";
        return userInDB.toJSON();
    }
}
