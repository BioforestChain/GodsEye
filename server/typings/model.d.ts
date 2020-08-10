type MongooseDocument = import('mongoose').Document
type DocumentToObjectOptions = import('mongoose').DocumentToObjectOptions

declare type MongoModel = import('mongoose').Connection & {
    modVersion: import('mongoose').Model<BFChainGodEyesMongoModel.VersionInfoMongoModel>
    modUser: import('mongoose').Model<BFChainGodEyesMongoModel.UserInfoMongoModel>
    modNode: import('mongoose').Model<BFChainGodEyesMongoModel.NodeInfoMongoModel>
    modGensisBlockInfo: import('mongoose').Model<BFChainGodEyesMongoModel.GensisBlockAndLicenseMongoModel>
    modVerificationCode: import('mongoose').Model<BFChainGodEyesMongoModel.VerificationInfoMongoModel>
    modCachePersistence: import('mongoose').Model<BFChainGodEyesMongoModel.CachePersistenceMongoModel>
    modNodeIdentity: import('mongoose').Model<BFChainGodEyesMongoModel.NodeIdentityMongoModel>
}

declare namespace BFChainGodEyesMongoModel {
    //版本信息
    type VersionInfoInsertModel = {
        id: string
        version: string
        versionNumber: number
        use: number
        type: number
        height: number
        os: string
        totalSize: number
        files: Upgrade.PackageFile[]
        i18n: Upgrade.I18n
    }

    type VersionInfoMongoModel = VersionInfoInsertModel & MongooseDocument
    //验证码信息
    type VerificationInfoInsertModel = BFChainGodEyes.VerificationCodeInfo
    type VerificationInfoMongoModel = VerificationInfoInsertModel & MongooseDocument

    //用户信息
    type UserInfoInsertModel = BFChainGodEyes.UserInfo
    type UserInfoMongoModel = UserInfoInsertModel & MongooseDocument

    //节点信息
    type NodeInfoInsertModel = BFChainGodEyes.NodeInfo
    type NodeInfoMongoModel = NodeInfoInsertModel & MongooseDocument

    //身份信息
    type NodeIdentityInsertModel = BFChainGodEyes.NodeIdentity
    type NodeIdentityMongoModel = NodeIdentityInsertModel & MongooseDocument

    //缓存持久化
    type CachePersistenceInsertModel = { key: string; data: object }
    type CachePersistenceMongoModel = CachePersistenceInsertModel & MongooseDocument

    //区块
    type BlockRemarkJSON = BFChainCore.CommonBlockRemarkJSON & BFChainCore.RoundLastBlockRemarkJSON & BFChainCore.GenesisBlockRemarkJSON
    interface BlockRemarkModel extends BlockRemarkJSON {
        rate: string
    }

    interface BlocksInsertModel<BlockRemarkModel> extends BFChainCore.BlockJSON<BlockRemarkModel> {
        toObject: (options: DocumentToObjectOptions) => BFChainCore.BlockJSON<BlockRemarkJSON>
    }
    type BlocksMongoModel<BlockRemarkModel> = BlocksInsertModel<BlockRemarkModel> & MongooseDocument

    //授权文件
    type LicenseJSON = BFChainLicense.LicenseJSON
    type LicenseMongoModel = LicenseJSON & MongooseDocument

    //创世块和授权文件
    type GensisBlockAndLicenseMongoModel = {
        license: LicenseMongoModel
        gensisBlock: BlocksMongoModel
        creator: string
    } & MongooseDocument
}
