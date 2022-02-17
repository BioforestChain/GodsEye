import { Injectable } from "@bfchain/util";
import { configHelper } from "../helpers/config/configHelper";
import crypto from "crypto";
import { Database } from "./mongo/database";
import { logger } from "../logger";
import { ROLE, USER_STATUS } from "../common";
import { MongoClient } from "./mongo/MongoClient";
import { RandomStringHelper } from "../helpers/randomStringHelper";

@Injectable()
export class UserDB extends Database<BFChainGodEyesMongoModel.UserInfoMongoModel> {
    constructor(private _mongoClient: MongoClient, private _randomStringHelper: RandomStringHelper) {
        super(_mongoClient.mongoDb.modUser, "UserDB");
    }

    static encryptPassword(password: string): string {
        return crypto.createHash("sha256").update(password).digest("hex");
    }

    async getEmailsByGensisBlockSignature(gensisBlockSignature: string) {
        const emails = [];
        const users = await this.model.find({ bindingGensisBlockSignatures: gensisBlockSignature }, { _id: 0, email: 1 }).lean();
        if (users && users.length) {
            for (const user of users) {
                emails.push(user.email);
            }
        }
        return emails;
    }

    /**把配置中的用户插入到数据库*/
    async saveFromConfig() {
        const configUsers = configHelper.baseConfig.userInfo;
        if (configUsers && Object.prototype.toString.call(configUsers) === "[object Object]") {
            const user = Object.assign({}, configUsers) as BFChainGodEyes.UserInfo;
            user.password = UserDB.encryptPassword(user.password);
            user.status = USER_STATUS.NORMAL;
            user.role = ROLE.SUPER_ADMIN;
            user.bindingGensisBlockSignatures = [];
            user.uid = this._randomStringHelper.generateUidByEmail(user.email);
            const superAdminInfo = await this.model.findOne({ role: ROLE.SUPER_ADMIN, email: { $ne: user.email } }, { _id: 0, email: 1 });
            const myEmailAccount = await this.model.findOne({ email: user.email }, { _id: 0, role: 1, email: 1 });
            let needInsert = false;
            if (myEmailAccount) {
                if (myEmailAccount.role !== ROLE.SUPER_ADMIN) {
                    await this.model.deleteOne({ email: user.email });
                    needInsert = true;
                }
            } else {
                needInsert = true;
            }
            if (superAdminInfo) {
                //如果已经有超级管理员并且包含不是配置里的用户,则把原有的超级管理员全部删除
                await this.model.deleteMany({ role: ROLE.SUPER_ADMIN });
            }
            if (needInsert) await this.model.insertMany([user]);
        }
    }

    async checkUser(email: string, password: string) {
        if (typeof email !== "string" || typeof password !== "string") {
            logger.debug(`user:${[...arguments]}`);
            throw new Error(`checkUser email or password is not string`);
        }
        const user = await this.model.findOne({ email }).select({ _id: 0 }).lean();
        if (!user) {
            throw new Error(`can't find user. email:${email}`);
        }
        if (user.password !== password) {
            throw new Error(`password wrong. email:${email}, password:${password}`);
        }
        return user;
    }

    async addUser(insertUser: { email: string; password: string; name: string; role: ROLE; status: USER_STATUS }) {
        const uid = this._randomStringHelper.generateUidByEmail(insertUser.email);
        const user = Object.assign(insertUser, { uid }, { bindingGensisBlockSignatures: [] });
        user.bindingGensisBlockSignatures = [];
        user.password = UserDB.encryptPassword(user.password);
        await this.model.insertMany([user]);
    }

    async findUserByRole(role: ROLE) {
        return this.model.find({ role }).lean();
    }

    async updateUserById(uid: string, updates: Partial<BFChainGodEyes.UserInfo>) {
        return this.model.updateOne({ uid }, updates);
    }
}
