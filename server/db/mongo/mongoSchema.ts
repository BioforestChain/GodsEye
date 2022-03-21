import { Schema, SchemaType } from "mongoose";
import { VERIFICATION_CODE_VALID_TIME, CHAIN_DATA_ANALYSIS_DATA_VALID_TIME } from "../../common";
// import { BFChainGodEyesMongoModel, MongoModel } from '../../typings/model'

function initDataBase(mongoDb: MongoModel) {
    // 版本信息表
    const versionInfoSchema = new Schema<BFChainGodEyesMongoModel.VersionInfoInsertModel>(
        {
            id: { type: String, unique: true },
            version: { type: String, required: true }, //版本号
            versionNumber: { type: Number, required: true },
            use: { type: Number, default: 1, required: true }, //版本用途（1.节点程序 2.升级程序）
            packageType: { type: Number, default: 1, required: true }, //安装包类型(1.pc 2.mobile)
            versionType: { type: Number, default: 1, required: true }, //版本类型（1.正式版 2.尝鲜版 3.部署版）
            height: { type: Number, required: true }, //更新高度
            totalSize: { type: Number, required: true }, //总大小（B）
            files: [new Schema({ name: String, hash: String, size: Number }, { _id: false })],
            os: { type: String, required: true },
            content: { type: String, required: true },
            uploaderName: { type: String, required: true },
            gensisBlockSignature: { type: String, required: false },
            images: { type: [String], required: true },
            // description: { type: String, required: true },
            // i18n: { content: { 'zh-Hans': String, eng: String }, description: { 'zh-Hans': String, eng: String } }, //国际化
        },
        {
            timestamps: true,
            versionKey: false,
        }
    );

    // versionInfoSchema.index({ id: 1 });

    versionInfoSchema.index({ versionNumber: -1, gensisBlockSignature: 1, use: 1, os: 1, versionType: 1 }, { unique: true });
    mongoDb.modVersion = mongoDb.model<BFChainGodEyesMongoModel.VersionInfoMongoModel>("versions", versionInfoSchema);
    // 版本信息表
    const patchVersionInfoSchema = new Schema<BFChainGodEyesMongoModel.PatchVersionInsertModel>(
        {
            version: { type: String, required: true, index: true, unique: true },
            info: { type: String, required: true, default: "" },
            status: { type: Number, required: true, default: 0 },
            type: { type: Number, required: true, default: 0 },
            upgradeType: { type: Number, required: true },
        },
        {
            timestamps: true,
            versionKey: false,
        }
    );

    mongoDb.modPatchVersion = mongoDb.model<BFChainGodEyesMongoModel.PatchVersionMongoModel>("patchVersions", patchVersionInfoSchema);

    /**链数据分析结果表 */
    const chainDataAnalysisResultSchema = new Schema<BFChainGodEyesMongoModel.ChainDataAnalysisResultModel>(
        {
            /**查询条件 */
            queryString: { type: String, required: true },
            /**结果 */
            result: { type: Schema.Types.Mixed, required: true },
            /**在结果集中的索引 */
            index: { type: Number, required: true },
            /**过期时间 */
            expires: { type: Date, required: true },
        },
        {
            versionKey: false,
        }
    );
    chainDataAnalysisResultSchema.index({ queryString: 1, index: 1 }, { unique: true });
    chainDataAnalysisResultSchema.index({ expires: 1 }, { expires: `0ms` });
    mongoDb.modChainDataAnalysisResult = mongoDb.model<BFChainGodEyesMongoModel.ChainDataAnalysisResultModel>(
        "chainDataAnalysisResult",
        chainDataAnalysisResultSchema
    );

    /**验证码信息表 */
    const verificationCodeSchema = new Schema<BFChainGodEyesMongoModel.VerificationInfoInsertModel>(
        {
            /**邮箱 */
            email: { type: String, required: true },
            /**代码 */
            code: { type: String, required: true },
            /**过期时间戳 */
            createAt: { type: Date, required: true },
            /**验证码状态 */
            status: { type: Number, required: true },
        },
        {
            versionKey: false,
        }
    );
    verificationCodeSchema.index({ email: 1 }, { unique: true });
    verificationCodeSchema.index({ createAt: 1 }, { expires: `${VERIFICATION_CODE_VALID_TIME}ms` });
    mongoDb.modVerificationCode = mongoDb.model<BFChainGodEyesMongoModel.VerificationInfoMongoModel>("verificationCodes", verificationCodeSchema);

    /**节点管理配置 */
    const nodeManageConfigSchema = new Schema<BFChainGodEyesMongoModel.NodeManageConfigInsertModel>(
        {
            /**名字 */
            name: { type: String, required: true },
            /**链标识 */
            gensisBlockSignature: { type: String, required: true },
            /**配置 */
            config: { type: Object, required: true },
            /**版本 */
            version: { type: Number },
        },
        {
            versionKey: false,
            timestamps: true,
            minimize: false,
        }
    );
    nodeManageConfigSchema.index({ gensisBlockSignature: 1, name: 1 }, { unique: true });
    mongoDb.modNodeManageConfig = mongoDb.model<BFChainGodEyesMongoModel.NodeManageConfigMongoModel>("nodeManageConfigs", nodeManageConfigSchema);

    // 用户信息表
    const userSchema = new Schema<BFChainGodEyesMongoModel.UserInfoInsertModel>(
        {
            email: { type: String, required: true, unique: true },
            password: { type: String, required: true },
            uid: { type: String, required: true },
            name: { type: String, required: true },
            role: { type: Number, required: true }, //角色
            status: { type: Number, required: true }, //账户状态
            bindingGensisBlockSignatures: { type: [String], required: true }, //绑定的角色数组
            // createdAt: Number,
            // updatedAt: Number,
            // verificationCode: { type: verificationCodeSchema, required: false },
        },
        {
            versionKey: false,
            timestamps: true,
            // {
            //     currentTime: () => Date.now(),
            // },
        }
    );

    // userSchema.index({ email: 1 }, { unique: true })
    userSchema.index({ name: 1 }, { unique: true });
    userSchema.index({ uid: 1 }, { unique: true });
    userSchema.index({ bindingGensisBlockSignatures: 1 });
    userSchema.index({ email: 1, password: 1 }); //这个复合索引可以免费获得 email:1 索引,隐式索引
    mongoDb.modUser = mongoDb.model<BFChainGodEyesMongoModel.UserInfoMongoModel>("users", userSchema);

    // 节点信息表
    const nodeInfoSchema = new Schema<BFChainGodEyesMongoModel.NodeInfoInsertModel>(
        {
            /**节点名称 */
            name: { type: String },
            /**创建人的uid */
            creator: { type: String, required: true },
            /**hostname */
            hostname: { type: String, required: true },
            /**端口 */
            port: { type: Number, required: true },
            /**节点管理密码 */
            password: { type: String, required: true },
            gensisBlockSignature: { type: String, required: true },
        },
        {
            versionKey: false,
            timestamps: true,
        }
    );

    nodeInfoSchema.index({ hostname: 1, gensisBlockSignature: 1 }, { unique: true });
    // nodeInfoSchema.index({ gensisBlockSignature: 1, name: 1 }, { unique: true })//项目代码限制
    mongoDb.modNode = mongoDb.model<BFChainGodEyesMongoModel.NodeInfoMongoModel>("nodes", nodeInfoSchema);

    // 节点身份信息表
    const nodeIdentitySchema = new Schema<BFChainGodEyesMongoModel.NodeIdentityInsertModel>(
        {
            address: { type: String, required: true },
            /**和address联合主键 */
            gensisBlockSignature: { type: String, required: true },
            /**添加此身份用户的uid */
            creator: { type: String, required: true },
            /**使用登录密码加密后的密钥 */
            encryptedSecret: { type: String, required: true },
            encryptedSecondSecret: { type: String },
            /**标识身份关联到哪个节点 */
            nodeId: { type: String },
            /**身份当前使用什么节点密钥进行加密的,如果此字段与真正的节点密码不同,则此密钥无效,可通过重新关联或者校验密码来拯救 */
            nodePassword: { type: String },
            /**使用节点密码解密后的密钥,最后发到矿机的就是此字段 */
            key: { type: String },
            secondKey: { type: String },
        },
        {
            versionKey: false,
            timestamps: true,
        }
    );

    nodeIdentitySchema.index({ address: 1, gensisBlockSignature: 1, creator: 1 /* , nodeCreator: 1, key: 1 */ }, { unique: true });
    mongoDb.modNodeIdentity = mongoDb.model<BFChainGodEyesMongoModel.NodeIdentityMongoModel>("node_identity", nodeIdentitySchema);

    // 区块信息
    const blockMongoSchema = new Schema<BFChainGodEyesMongoModel.BlocksInsertModel>(
        {
            version: { type: Number, required: true }, // 区块版本号
            height: { type: Number, required: true, index: true }, // 区块高度
            blockSize: { type: Number, required: true }, // 区块大小，包含交易
            signature: { type: String, required: true, index: true }, // 区块签名
            generatorPublicKey: { type: String, required: true }, // 区块锻造者公钥
            numberOfTransactions: { type: Number, required: true, default: 0 }, // 区块打包的交易数量
            payloadHash: { type: String, required: true }, // 区块处理交易 hash
            payloadLength: { type: Number, required: true }, // 区块处理的交易 hash 长度
            previousBlockSignature: { type: String, required: false, default: "" }, // 上一个区块的 signature
            timestamp: { type: Number, required: true }, // 区块锻造的时间戳
            totalAmount: { type: String, required: true, default: "0" }, // 区块内流通的资产数量
            totalFee: { type: String, required: true, default: "0" }, // 区块内所有交易的手续费
            reward: { type: String, required: true, default: "0" }, // 区块的锻造奖励
            magic: { type: String, required: true }, // 区块所属的网络标识符
            remark: { type: Object, required: false }, // 区块的备注信息
            asset: { type: Object, require: true },
            statisticInfo: { type: Object, required: true },
            roundOfflineGeneratersHashMap: { type: Object, required: true, default: {} },
            dateCreated: { type: Number, required: true, default: 0 }, // 文档的保存时间 // 文档的保存时间
        },
        {
            toObject: {
                transform: (doc, ret) => {
                    ret.remark = ret.remark || {};
                    ret.transactions = [];
                },
            },
            _id: false,
        }
    );

    blockMongoSchema.index({ signature: 1 }, { unique: true });

    /**授权文件 */
    const licenseSchema = new Schema<BFChainGodEyesMongoModel.LicenseMongoModel>(
        {
            companyName: { type: String, required: true },
            creditNum: { type: String, required: true },
            companyLocation: { type: String, required: true },
            licenseExpiredHeight: { type: String, required: true },
            maxPeerNum: { type: String, required: true },
            maxTPS: { type: String, required: true },
            transactionRange: { type: [String], required: true },
            genesisBlockHash: { type: String, required: true },
            genesisBlockMagic: { type: String, required: true },
            publicKey: { type: String, required: true },
            signature: { type: String, required: true },
        },
        {
            _id: false,
        }
    );

    /**链信息表 */
    const gensisBlockInfoSchema = new Schema<BFChainGodEyesMongoModel.GensisBlockAndLicenseMongoModel>(
        {
            license: { type: licenseSchema, required: true },
            gensisBlock: { type: blockMongoSchema, required: true },
            creator: { type: String, required: true },
        },
        {
            // timestamps: {
            //     currentTime: () => Date.now(),
            // },
            versionKey: false,
            timestamps: true,
        }
    );
    mongoDb.modGensisBlockInfo = mongoDb.model<BFChainGodEyesMongoModel.GensisBlockAndLicenseMongoModel>("gensisBlockInfo", gensisBlockInfoSchema);

    /**缓存持久化表 */
    const cachePersistenceSchema = new Schema<BFChainGodEyesMongoModel.CachePersistenceMongoModel>(
        {
            key: String,
            data: Object,
        },
        {
            versionKey: false,
            timestamps: true,
        }
    );
    cachePersistenceSchema.index({ key: 1 }, { unique: true });
    mongoDb.modCachePersistence = mongoDb.model<BFChainGodEyesMongoModel.CachePersistenceMongoModel>("cachePersistence", cachePersistenceSchema);

    /**计划任务表 */
    const scheduledTaskSchema = new Schema<BFChainGodEyesMongoModel.ScheduledTaskMongoModel>(
        {
            /**任务名 */
            name: { type: String, required: true },
            /**任务名可以重复,用这个字段来标识本组任务 */
            groupId: { type: String, required: true },
            // /**节点名称 展示用 */
            // nodeName: { type: String },
            // /**节点hostname 展示用,最后执行的时候可能不在此hostname上 */
            // nodeHostname: { type: String, required: true },
            /**任务类型 */
            type: { type: Number, required: true },
            /**备用字段,不同类型的任务有不同的用处 */
            alternateField: { type: Schema.Types.Mixed },
            /**任务参数 */
            args: { type: Schema.Types.Mixed, required: true },
            // /**节点id */
            // nodeId: { type: String, required: true },
            /**链签名 */
            gensisBlockSignature: { type: String, required: true },
            // /**任务状态 */
            // status: { type: Number, required: true },
            /**任务执行条件 */
            execOn: new Schema({ time: { type: Date, required: true }, height: { type: Number, required: true } }, { _id: false }),
            // /**任务执行结果 */
            // result: { type: Schema.Types.Mixed },
        },
        {
            versionKey: false,
            timestamps: true,
        }
    );
    scheduledTaskSchema.index({ groupId: 1 }, { unique: true });
    mongoDb.modScheduledTask = mongoDb.model<BFChainGodEyesMongoModel.ScheduledTaskMongoModel>("scheduled_task", scheduledTaskSchema);

    /**计划任务记录表 */
    const scheduledTaskRecordSchema = new Schema<BFChainGodEyesMongoModel.ScheduledTaskRecordMongoModel>(
        {
            /**任务名可以重复,用这个字段来标识本组任务 */
            groupId: { type: String, required: true },
            /**节点名称 展示用 */
            nodeName: { type: String },
            /**节点hostname 展示用,最后执行的时候可能不在此hostname上 */
            nodeHostname: { type: String, required: true },
            /**节点id */
            nodeId: { type: String, required: true },
            /**任务状态 */
            status: { type: Number, required: true },
            /**任务执行结果 */
            result: { type: Schema.Types.Mixed },
        },
        {
            versionKey: false,
            timestamps: true,
        }
    );
    scheduledTaskRecordSchema.index({ groupId: 1, nodeId: 1 }, { unique: true });
    mongoDb.modScheduledTaskRecord = mongoDb.model<BFChainGodEyesMongoModel.ScheduledTaskRecordMongoModel>("scheduled_task_record", scheduledTaskRecordSchema);

    /**授权用的密码表 */
    const authorizationKeySchema = new Schema<BFChainGodEyesMongoModel.AuthorizationKeyMongoModel>(
        {
            key: { required: true, type: String },
        },
        {
            versionKey: false,
            timestamps: true,
        }
    );
    authorizationKeySchema.set("capped", { size: 1, max: 1 });
    mongoDb.modAuthorizationKey = mongoDb.model<BFChainGodEyesMongoModel.AuthorizationKeyMongoModel>("authorization_key", authorizationKeySchema);

    /**授权记录表 */
    const authorizeRecordSchema = new Schema<BFChainGodEyesMongoModel.AuthorizeRecordMongoModel>(
        {
            username: { required: true, type: String },
            sequenceCode: { required: true, type: String },
            orderNumber: { required: true, type: String },
            /**目标账号 */
            target: { required: true, type: String },
            status: { required: true, type: Number },
            message: { required: true, type: String },
        },
        {
            versionKey: false,
            timestamps: true,
        }
    );
    authorizeRecordSchema.index({ sequenceCode: 1 });
    mongoDb.modAuthorizeRecord = mongoDb.model<BFChainGodEyesMongoModel.AuthorizeRecordMongoModel>("authorize_record", authorizeRecordSchema);

    // 节点收益情况
    const nodeProfitSchema = new Schema<BFChainGodEyesMongoModel.NodeProfitMongoModel>(
        {
            /**节点ID */
            hostname: { type: String, required: true },
            /**收益数量 */
            profit: { type: String, required: true },
            /**收益时间 */
            profitTime: { type: Date, required: true },
            /**链签名 */
            gensisBlockSignature: { type: String, required: true },
        },
        {
            versionKey: false,
        }
    );
    nodeProfitSchema.index({ hostname: 1, gensisBlockSignature: 1, profitTime: 1 }, { unique: true });
    mongoDb.modNodeProfit = mongoDb.model<BFChainGodEyesMongoModel.NodeProfitMongoModel>("node_profit", nodeProfitSchema);
    // 链总收益情况
    const nodeTotalProfitSchema = new Schema<BFChainGodEyesMongoModel.NodeTotalProfitMongoModel>(
        {
            /**收益数量 */
            profit: { type: String, required: true },
            /**链签名 */
            gensisBlockSignature: { type: String, required: true },
        },
        {
            versionKey: false,
        }
    );
    nodeTotalProfitSchema.index({ gensisBlockSignature: 1 }, { unique: true });
    mongoDb.modNodeTotalProfit = mongoDb.model<BFChainGodEyesMongoModel.NodeTotalProfitMongoModel>("node_total_profit", nodeTotalProfitSchema);

    // 版本信息表
    const interfaceAuthSchema = new Schema<BFChainGodEyesMongoModel.InterfaceAuthInsertModel>(
        {
            /**接口名 */
            interfaceName: { type: String, required: true, index: true, unique: true },
            /**权限 */
            auth: { type: Number, required: true, default: 0 },
            /**调用方法 */
            method: { type: String, required: true },
            /**调用路径 */
            path: { type: String, required: true },
            /**是否能修改权限 */
            canModify: { type: Boolean, required: true, default: true },
            /**接口含义 */
            mean: { type: String, required: true },
            /**接口类型 */
            type: { type: Number, required: true },
            /**修改日期  */
            updatedAt: { type: Number, required: true, default: 0 },
        },
        {
            versionKey: false,
        }
    );

    mongoDb.modInterfaceAuth = mongoDb.model<BFChainGodEyesMongoModel.InterfaceAuthMongoModel>("interfaceAuths", interfaceAuthSchema);

    return mongoDb;
}
export { initDataBase };
