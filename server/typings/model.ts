type MongooseDocument = import("mongoose").Document;
type ToObjectOptions = import("mongoose").ToObjectOptions;

declare type MongoModel = import("mongoose").Connection & {
    modVersion: import("mongoose").Model<BFChainGodEyesMongoModel.VersionInfoMongoModel>;
    modPatchVersion: import("mongoose").Model<BFChainGodEyesMongoModel.PatchVersionMongoModel>;
    modUser: import("mongoose").Model<BFChainGodEyesMongoModel.UserInfoMongoModel>;
    modInterfaceAuth: import("mongoose").Model<BFChainGodEyesMongoModel.InterfaceAuthMongoModel>;
    modNode: import("mongoose").Model<BFChainGodEyesMongoModel.NodeInfoMongoModel>;
    modGensisBlockInfo: import("mongoose").Model<BFChainGodEyesMongoModel.GensisBlockAndLicenseMongoModel>;
    modVerificationCode: import("mongoose").Model<BFChainGodEyesMongoModel.VerificationInfoMongoModel>;
    modCachePersistence: import("mongoose").Model<BFChainGodEyesMongoModel.CachePersistenceMongoModel>;
    modNodeIdentity: import("mongoose").Model<BFChainGodEyesMongoModel.NodeIdentityMongoModel>;
    modNodeManageConfig: import("mongoose").Model<BFChainGodEyesMongoModel.NodeManageConfigMongoModel>;
    modChainDataAnalysisResult: import("mongoose").Model<BFChainGodEyesMongoModel.ChainDataAnalysisResultModel>;
    modScheduledTask: import("mongoose").Model<BFChainGodEyesMongoModel.ScheduledTaskMongoModel>;
    modScheduledTaskRecord: import("mongoose").Model<BFChainGodEyesMongoModel.ScheduledTaskRecordMongoModel>;
    modAuthorizationKey: import("mongoose").Model<BFChainGodEyesMongoModel.AuthorizationKeyMongoModel>;
    modAuthorizeRecord: import("mongoose").Model<BFChainGodEyesMongoModel.AuthorizeRecordMongoModel>;
    modNodeProfit: import("mongoose").Model<BFChainGodEyesMongoModel.NodeProfitMongoModel>;
    modNodeTotalProfit: import("mongoose").Model<BFChainGodEyesMongoModel.NodeTotalProfitMongoModel>;
};

declare namespace BFChainGodEyesMongoModel {
    //链数据分析结果
    type ChainDataAnalysisResultInsertModel = BFChainGodEyes.ChainDataAnalysisResult;
    type ChainDataAnalysisResultModel = ChainDataAnalysisResultInsertModel & MongooseDocument;

    //版本信息
    type VersionInfoInsertModel = BFChainGodEyes.Version;
    type VersionInfoMongoModel = VersionInfoInsertModel & MongooseDocument;
    //补丁版本信息
    type PatchVersionInsertModel = BFChainGodEyes.PatchVersion;
    type PatchVersionMongoModel = PatchVersionInsertModel & MongooseDocument;
    //验证码信息
    type VerificationInfoInsertModel = BFChainGodEyes.VerificationCodeInfo;
    type VerificationInfoMongoModel = VerificationInfoInsertModel & MongooseDocument;

    //用户信息
    type UserInfoInsertModel = BFChainGodEyes.UserInfo;
    type UserInfoMongoModel = UserInfoInsertModel & MongooseDocument;
    // 接口权限信息
    type InterfaceAuthInsertModel = BFChainGodEyes.InterfaceAuth;
    type InterfaceAuthMongoModel = InterfaceAuthInsertModel & MongooseDocument;
    //节点管理配置
    type NodeManageConfigInsertModel = BFChainGodEyes.NodeManageConfig;
    type NodeManageConfigMongoModel = NodeManageConfigInsertModel & MongooseDocument;

    //节点信息
    type NodeInfoInsertModel = BFChainGodEyes.NodeInfo;
    type NodeInfoMongoModel = NodeInfoInsertModel & MongooseDocument;

    //身份信息
    type NodeIdentityInsertModel = BFChainGodEyes.NodeIdentity;
    type NodeIdentityMongoModel = NodeIdentityInsertModel & MongooseDocument;

    //缓存持久化
    type CachePersistenceInsertModel = { key: string; data: object };
    type CachePersistenceMongoModel = CachePersistenceInsertModel & MongooseDocument;

    //计划任务模板
    type ScheduledTaskInsertModel = BFChainGodEyes.ScheduledTaskTemple;
    type ScheduledTaskMongoModel = ScheduledTaskInsertModel & MongooseDocument;

    //计划任务记录
    type ScheduledTaskRecordInsertModel = BFChainGodEyes.ScheduledTaskRecord;
    type ScheduledTaskRecordMongoModel = ScheduledTaskRecordInsertModel & MongooseDocument;

    //区块
    // interface BlockTransactionInfoInsertModel extends Omit<BFChainCore.BlockTransactionInfoJSON, 'transactionInBlocks'> {
    //     toObject: (options: ToObjectOptions) => BFChainCore.BlockJSON
    // }
    interface BlocksInsertModel extends BFChainCore.BlockJSON {
        dateCreated: number;
        toObject: (options: ToObjectOptions) => BFChainCore.BlockJSON;
    }
    // type BlocksInsertModel<BlockRemarkModel> = BFChainCore.BlockJSON<BlockRemarkModel>;
    type BlocksMongoModel = BlocksInsertModel & MongooseDocument;

    //授权文件
    type LicenseJSON = BFChainLicense.LicenseJSON;
    type LicenseMongoModel = LicenseJSON & MongooseDocument;

    //授权用的密码
    type AuthorizationKeyInsertModel = BFChainGodEyes.AuthorizationKey;
    type AuthorizationKeyMongoModel = AuthorizationKeyInsertModel & MongooseDocument;

    //授权用的密码
    type AuthorizeRecordInsertModel = BFChainGodEyes.AuthorizeRecord;
    type AuthorizeRecordMongoModel = AuthorizeRecordInsertModel & MongooseDocument;

    //创世块和授权文件
    type GensisBlockAndLicenseMongoModel = {
        license: LicenseMongoModel;
        gensisBlock: BlocksMongoModel;
        creator: string;
    } & MongooseDocument;

    //收益情况
    type NodeProfitInsertModel = BFChainGodEyes.NodeProfitInfo;
    type NodeProfitMongoModel = NodeProfitInsertModel & MongooseDocument;

    //总收益情况
    type NodeTotalProfitInsertModel = BFChainGodEyes.NodeTotalProfitInfo;
    type NodeTotalProfitMongoModel = NodeTotalProfitInsertModel & MongooseDocument;
}
