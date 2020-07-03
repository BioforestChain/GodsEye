type MongooseDocument = import("mongoose").Document;
type DocumentToObjectOptions = import("mongoose").DocumentToObjectOptions;

declare type MongoModel = import("mongoose").Connection & {
    modVersion: import("mongoose").Model<BFChainGodEyesMongoModel.VersionInfoMongoModel>;
    modUser: import("mongoose").Model<BFChainGodEyesMongoModel.UserInfoMongoModel>;
    modNode: import("mongoose").Model<BFChainGodEyesMongoModel.NodeInfoMongoModel>;
};

declare namespace BFChainGodEyesMongoModel {
    //版本信息
    type VersionInfoInsertModel = {
        id: string;
        version: string;
        versionNumber: number;
        use: number;
        type: number;
        height: number;
        os: string;
        totalSize: number;
        files: Upgrade.PackageFile[];
        i18n: Upgrade.I18n;
    };

    type VersionInfoMongoModel = VersionInfoInsertModel & MongooseDocument;

    //用户信息
    type UserInfoInsertModel = {
        username: string;
        password: string;
        name: string;
        authority: string;
    };

    type UserInfoMongoModel = UserInfoInsertModel & MongooseDocument;

    //节点信息
    type NodeInfoInsertModel = {
        ip: string;
        secrets: string[];
        netType: string;
    };

    type NodeInfoMongoModel = NodeInfoInsertModel & MongooseDocument;
}
