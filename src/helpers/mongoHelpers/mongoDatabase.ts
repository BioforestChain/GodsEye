import { Schema } from "mongoose";
import { MongoModel, VersionModel, UserModel } from "../../models/mongoModel";
import { AUTHORITY } from "../../models/dict";

function initDataBase(mongoDb: MongoModel) {
    // 版本信息表
    const versionInfoSchema = new Schema<VersionModel>(
        {
            id: { type: String, unique: true },
            version: { type: String }, //版本号
            versionNumber: { type: Number },
            use: { type: Number, default: 1 }, //版本用途（1.节点程序 2.升级程序）
            type: { type: Number, default: 1 }, //版本类型（1.普通更新版本 2.强制更新版本）
            height: Number, //强制更新高度
            totalSize: Number, //总大小（B）
            files: [
                new Schema(
                    {
                        name: String,
                        hash: String,
                        size: Number,
                    },
                    { _id: false },
                ),
            ],
            os: String,
            i18n: {
                content: {
                    "zh-Hans": String,
                    eng: String,
                },
                description: {
                    "zh-Hans": String,
                    eng: String,
                },
            }, //国际化
        },
        {
            _id: false,
            timestamps: true,
        },
    );

    // versionInfoSchema.index({ id: "hashed" });
    versionInfoSchema.index({ versionNumber: -1, use: 1, os: 1 }, { unique: true });
    mongoDb.modVersion = mongoDb.model<VersionModel>("version_info", versionInfoSchema);

    // 用户信息表
    const userSchema = new Schema<UserModel>(
        {
            user: { type: String, unique: true },
            password: { type: String, required: true },
            name: { type: String, required: true },
            authority: { type: AUTHORITY, required: true },
        },
        {
            _id: false,
            timestamps: true,
        },
    );

    userSchema.index({ user: "hashed" });
    userSchema.index({ user: 1, password: 1 });
    mongoDb.modUser = mongoDb.model<UserModel>("user", userSchema);

    return mongoDb;
}
export { initDataBase };
