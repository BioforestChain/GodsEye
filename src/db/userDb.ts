import { Injectable } from "@bfchain/util";
import { MongoHelper } from "../helpers/mongoHelpers/mongoHelper";

// 所有mongodb操作在db文件夹下进行。
@Injectable()
export class UserDb {
    constructor(private _mongoHelper: MongoHelper) {}

    async getUserByUserName(username: string) {
        // 字段修改为username
        await this._mongoHelper.findOne(this._mongoHelper.mongoDb.modUser, { username });
    }
}
