import { MongoHelper } from "./mongoHelpers/mongoHelper";
import { Injectable } from "@bfchain/util";
import { ConfigHelper } from "./config/configHelper";
import md5 from "md5";

@Injectable()
export class UserHelper {
    constructor(private _mongoHelper: MongoHelper, private _configHelper: ConfigHelper) {}

    /**把配置中的用户插入到数据库,重复的可能会报错,但是问题不大 */
    async insertUserFromConfig() {
        const configUsers = this._configHelper.baseConfig.userInfo;
        if (configUsers && configUsers instanceof Array && configUsers.length) {
            const insertUsers = configUsers.map(x => {
                x.password = md5(x.password);
                return x;
            });
            await this._mongoHelper.insertData(this._mongoHelper.mongoDb.modUser, insertUsers, {
                /**失败一个也不影响其他记录的保存 */ ordered: false,
            });
        }
    }

    async checkUser(user: { user: string; password: string }) {
        const userInDB = await this._mongoHelper.findOne(this._mongoHelper.mongoDb.modUser, user);
        if (!userInDB) throw "user validation failed";
        return userInDB.toJSON();
    }
}
