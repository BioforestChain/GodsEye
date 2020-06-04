import { Injectable } from "@bfchain/util";
import { configHelper } from "../helpers/config/configHelper";
import crypto from "crypto";
import { Database } from "./database";
import { mongoApi } from "./mongo/mongoApi";
import { logger } from "../logger";

@Injectable()
export class UserDB extends Database<BFChainGodEyesMongoModel.UserInfoMongoModel> {
    constructor() {
        super(mongoApi.mongoDb.modUser, "UserDB");
    }

    /**把配置中的用户插入到数据库,重复的可能会报错,但是问题不大 */
    async saveFromConfig() {
        const configUsers = configHelper.baseConfig.userInfo;
        if (configUsers && configUsers instanceof Array && configUsers.length) {
            const insertUsers = configUsers.map(x => {
                const hash = crypto.createHash("sha256");
                hash.update(x.password);
                x.password = hash.digest("hex");
                return x;
            });
            /**失败一个也不影响其他记录的保存 */
            await this.dbInsert(insertUsers, { ordered: false });
        }
    }

    async checkUser(username: string, password: string) {
        if (typeof username !== "string" || typeof password !== "string") {
            logger.debug(`user:${[...arguments]}`);
            throw new Error(`checkUser username or password is not string`);
        }
        const user = await this.getOneData({ username });
        if (!user) {
            throw new Error(`can't find user. username:${username}`);
        }
        if (user.password !== password) {
            throw new Error(`password wrong. username:${username}, password:${password}`);
        }
        return user;
    }
}
