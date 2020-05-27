import { Schema } from "mongoose";

function initDataBase(mongoDb: MongoModel) {
    // 版本信息表
    const versionInfoSchema = new Schema<BFChainGodEyesMongoModel.VersionInfoInsertModel>(
        {
            id: { type: String, unique: true },
            version: { type: String }, //版本号
            versionNumber: { type: Number },
            use: { type: Number, default: 1 }, //版本用途（1.节点程序 2.升级程序）
            type: { type: Number, default: 1 }, //版本类型（1.普通更新版本 2.强制更新版本）
            height: Number, //强制更新高度
            totalSize: Number, //总大小（B）
            files: [new Schema({ name: String, hash: String, size: Number }, { _id: false })],
            os: String,
            i18n: { content: { "zh-Hans": String, eng: String }, description: { "zh-Hans": String, eng: String } }, //国际化
        },
        {
            _id: false,
            timestamps: true,
        }
    );

    // versionInfoSchema.index({ id: "hashed" });
    versionInfoSchema.index({ versionNumber: -1, use: 1, os: 1 }, { unique: true });
    mongoDb.modVersion = mongoDb.model<BFChainGodEyesMongoModel.VersionInfoMongoModel>("versions", versionInfoSchema);

    // 用户信息表
    const userSchema = new Schema<BFChainGodEyesMongoModel.UserInfoInsertModel>(
        {
            username: { type: String, unique: true },
            password: { type: String, required: true },
            name: { type: String, required: true },
            authority: { type: String, required: true },
        },
        {
            _id: false,
            timestamps: true,
        }
    );

    userSchema.index({ user: "hashed" }, { unique: true });
    userSchema.index({ user: 1, password: 1 });
    mongoDb.modUser = mongoDb.model<BFChainGodEyesMongoModel.UserInfoMongoModel>("users", userSchema);

    // 节点信息表
    const nodeInfoSchema = new Schema<BFChainGodEyesMongoModel.NodeInfoInsertModel>(
        {
            ip: { type: String, required: true },
            netType: { type: String, required: true },
            secrets: { type: Array, required: true },
        },
        {
            _id: false,
            timestamps: true,
        }
    );

    nodeInfoSchema.index({ ip: 1, netType: 1 }, { unique: true });
    mongoDb.modNode = mongoDb.model<BFChainGodEyesMongoModel.NodeInfoMongoModel>("nodes", nodeInfoSchema);

    return mongoDb;
}
export { initDataBase };
