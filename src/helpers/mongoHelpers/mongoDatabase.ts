import { Schema } from "mongoose";
import { MongoModel,VersionMongoDBModel } from "../../models/mongoModel";

function initDataBase(mongoDb: MongoModel) {
    // 版本信息表
    const versionInfoMongoSchema = new Schema<VersionMongoDBModel>(
        {
            id: { type: String },
            version: { type: String },
            versionNumber: { type: Number },
            height: { type: String },
            totalSize: { type: String },
            i18n: {
                content: {
                    eng: { type: String },
                    "zh-Hans": { type: String },
                },
            },
            files: [
                {
                    size: { type: String },
                    hash: { type: String },
                    name: { type: String },
                },
            ],
            type: { type: Number },
            use: { type: Number },
        },
        {
            _id: false,
        },
    );

    versionInfoMongoSchema.index({ id: "hashed" });
    mongoDb.modVersion = mongoDb.model<VersionMongoDBModel>(
        "version_info",
        versionInfoMongoSchema,
    );

    return mongoDb;
}
export { initDataBase };
