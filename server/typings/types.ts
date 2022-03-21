declare namespace BFChainGodEyes {
    type LarkHelperEvent = { sendMsg: [string] };

    type taskManagerEvent = { addTask: [ScheduledTask]; removeTask: [string, string] };

    type nodeConnectedEvent = { nodeRequest: [string, string] };

    type RESPONSE_CODE = import("../common").RESPONSE_CODE;

    type ResponseData = any;

    type HTTP_METHODS = import("../common").HTTP_METHODS;
    interface IAPIRouteEntry {
        urlOption: { method: HTTP_METHODS; path: string };
        handler: any;
        version?: string;
    }

    type ApiOption = { method: HTTP_METHODS; path: string; auth: number };

    type API_TAGS = keyof typeof import("../common").API_OPTION;

    type UserInfo = {
        /**邮箱 */
        email: string;
        /**密码 */
        password: string;
        /**名称 */
        name: string;
        /**角色 */
        role: import("../common").ROLE;
        /**状态 */
        status: import("../common").USER_STATUS;
        /**uid */
        uid: string;
        /**绑定的gensisBlockSignature数组,管理员目前只有一个元素,超级管理员没有(空数组),节点管理员可有多个 */
        bindingGensisBlockSignatures: string[];
    };

    /** 接口权限信息 */
    type InterfaceAuth = {
        /**接口名 */
        interfaceName: string;
        /**权限 */
        auth: number;
        /**调用方法 */
        method: string;
        /**调用路径 */
        path: string;
        /**是否能修改权限 */
        canModify: boolean;
        /**接口含义 */
        mean: string;
        /**接口类型 */
        type: number;
        /**修改日期  */
        updatedAt: number;
    };

    /**验证码信息 */
    type VerificationCodeInfo = {
        /**邮箱 */
        email: string;
        /**代码 */
        code: string;
        /**创建时间 */
        createAt: Date;
        /**验证码状态 */
        status: import("../common").VERIFICATION_CODE_STATUS;
    };

    /**链数据分析结果 */
    type ChainDataAnalysisResult = {
        /**查询条件 */
        queryString: string;
        /**结果 */
        result: any;
        /**在结果集中的下表 */
        index: number;
        /**过期时间 */
        expires: Date;
    };

    /**失效token */
    type InvalidUsersToken = { [uid: string]: Date };

    type NetTypeConfig = {
        /**网络类型 */
        netType: "testnet" | "mainnet";
    };
    /** /conf/baseConfig.json */
    type BaseConfig = {
        /**是否开启静态服务器 */
        turnOnStaticServer: boolean;
        /**用户信息 */
        userInfo: {
            email: string;
            password: string;
            name: string;
        };
        /**发邮件的配置 */
        mail: {
            hostname: string;
            port: number;
            username: string;
            password: string;
            secure: boolean;
        };
        /**以什么协议开启服务 */
        httpOrHttps: "http" | "https" | "both";
        /**端口号 */
        ports: {
            /**上帝之眼的https端口号 */
            httpsPort: number;
            /**上帝之眼的http端口号 */
            httpPort: number;
            /**mongodb端口号 */
            mongo: number;
        };
        /**连接超时时间，毫秒 */
        timeout: number;
        mongoDb: {
            /**是否允许外部连接 */
            externalConnection: true;
            user: {
                /**用户名 */
                user: string;
                /**密码 */
                pwd: string;
            };
            /**数据路径 */
            dbPath: {
                win32: string;
                linux: string;
                darwin: string;
                freebsd: string;
                aix: string;
            };
            /**日志路径 */
            logPath: {
                win32: string;
                linux: string;
                darwin: string;
                freebsd: string;
                aix: string;
            };
            /**超时时间 */
            timeout: number;
        };
        /**日志等级 */
        logLevel: "debug" | "info" | "error";
        /**日志保留天数 */
        logKeepDays: 3;
        /**通知设置 */
        notice: {
            /**是否开启飞书通知 */
            larkEnable: boolean;
            /**是否开启邮件通知 */
            emailEnable: boolean;
            /**节点监控设置 */
            nodeMonitor: {
                /**节点cpu占用大于此百分比时将发送通知,取值范围0~100的整数,0为不监控该值 */
                cpu: number;
                /**节点内存占用大于此百分比时将发送通知,取值范围0~100的整数,0为不监控该值 */
                memory: number;
                /**节点硬盘占用大于此百分比时将发送通知,取值范围0~100的整数,0为不监控该值 */
                disk: number;
                /**区块落后数大于此值时将发送通知,取值范围0~正无穷的整数,0为不监控该值*/
                behindHeight: number;
                /**通知周期,下一次发通知至少需要等待的时间,取值范围1~72,范围小时*/
                noticeCycle: number;
            };
        };
        /**通过直连进行数据分析的pc节点程序的mongoDB配置 */
        dataAnalysisMongoDB: {
            port: number;
            user: string;
            pwd: string;
        };
    };

    type MongoConfigModel = {
        port: number;
        user: {
            user: string;
            pwd: string;
        };
        mongoPath: string;
        dbPath: string;
        logPath: string;
    };

    /**矿机api返回类型 */
    type ApiReturnType = { success: boolean; hostname: string; data?: any; port: number | undefined; message: string; arg?: any };

    /**矿机错误信息类型 */
    type FailInfoType = {
        hostname: string;
        message: string;
        code?: string;
        uuid?: string;
    };

    /**矿机api返回给客户端的数据 */
    type ApiRetData = {
        /**成功个数 */
        successCount: number;
        /**失败个数 */
        failCount: number;
        /**api调用成功后，节点返回的信息 */
        successInfo: any[];
        /**api调用失败后，节点返回的信息 */
        failInfo: FailInfoType[];
    };
    /**中间件接口 */
    interface MiddlewareInterface {
        /**返回中间件 */
        middleware(ctx: KoaContext, next?: KoaNext): Promise<void>;
    }

    /**检查参数配置 */
    type RuleCheckOption = import("../middleware/checkArgs/ruleCheckOption").RuleCheckOption;

    /**检查参数配置包装 */
    type RuleOption = {
        [key: string]: RuleCheckOption | RuleOption;
    };

    /**节点信息 */
    type NodeInfo = {
        _id: string;
        /**节点名称 */
        name?: string;
        /**矿机添加人的uid */
        creator: string;
        /**hostname */
        hostname: string;
        /**节点管理密码 */
        password: string;
        /**端口 */
        port: number;
        /**链标识 */
        gensisBlockSignature: string;
        // createdAt: Date
        // updatedAt: Date
    };

    // type NodeIdentity = {
    //     /**矿机添加人的uid */
    //     nodeCreator: string
    //     /**hostname */
    //     hostname: string
    //     /**加密后的私钥 */
    //     key: string
    //     /**加密后的二次密钥 */
    //     secondKey?: string
    //     /**地址 */
    //     address: string
    //     /**链标识 */
    //     gensisBlockSignature: string
    //     /**节点密码 */
    //     nodePassword:string
    //     // status: import('../common').NODE_IDENTITY_STATUS
    //     // createdAt: Date
    //     // updatedAt: Date
    // }

    type NodeIdentity = {
        address: string;
        /**和address联合主键 */
        gensisBlockSignature: string;
        /**添加此身份用户的uid */
        creator: string;
        /**使用登录密码加密后的密钥 */
        encryptedSecret: string;
        encryptedSecondSecret?: string;
        /**标识身份关联到哪个节点 */
        nodeId?: string;
        /**身份当前使用什么节点密钥进行加密的,如果此字段与真正的节点密码不同,则此密钥无效,可通过重新关联或者校验密码来拯救 */
        nodePassword?: string;
        /**使用节点密码解密后的密钥,最后发到矿机的就是此字段 */
        key?: string;
        secondKey?: string;
    };

    /** 安装包文件 */
    type PackageFile = {
        name: string;
        hash: string;
        size: number;
    };

    /** 版本信息 */
    type Version = {
        id: string;
        version: string;
        versionNumber: number;
        use: import("../common").VERSION_USE;
        packageType: import("../common").PACKAGE_TYPE;
        versionType: import("../common").VERSION_TYPE;
        height: number;
        totalSize: number;
        files: PackageFile[];
        os: import("../common").PACKAGE_OS;
        content: string;
        uploaderName: string;
        gensisBlockSignature?: string;
        images: string[];
    };

    /** 补丁版本信息 */
    type PatchVersion = {
        /**版本号 */
        version: string;
        /**版本信息 */
        info: string;
        /**版本状态 0: 尚未更新, 1:更新中, 2: 更新完成  */
        status: number;
        /**版本类型 0: 数据更新 */
        type: number;
        /**更新类型 0: 更新失败允许使用, 1: 影响失败不允许运行 */
        upgradeType: number;
    };

    type ScheduledTaskArg = {
        SET_NODE_CONFIG: { hostname: string; port: number; password: string; data: any; gensisBlockSignature: string };
    };

    type TaskTypeKey = "SET_NODE_CONFIG" | any;

    type GetChild<T, K> = K extends keyof T ? T[K] : never;

    type TaskExFields = {
        SET_NODE_CONFIG: {
            type: import("../common").TASK_TYPE.SET_NODE_CONFIG;
            args: any;
            // alternateField: string
        };
    };

    /**计划任务的执行结果 */
    type ScheduledTaskRecord = {
        _id: string;
        /**任务名可以重复,用这个字段来标识本组任务 */
        groupId: string;
        result: {
            success: boolean;
            message: string;
        } | null;
        /**节点id */
        nodeId: string;
        /**展示用 */
        nodeName?: string;
        /**展示用,最后执行的时候可能不在此hostname上 */
        nodeHostname: string;
        /**任务状态 */
        status: import("../common").TASK_STATUS;
    };

    /**计划任务模板  */
    type ScheduledTaskTemple<T extends TaskTypeKey = any> = {
        /**任务名 */
        name: string;
        /**任务名可以重复,用这个字段来标识本组任务 */
        groupId: string;
        // /**节点id */
        // nodeId: string
        // /**展示用 */
        // nodeName?: string
        // /**展示用,最后执行的时候可能不在此hostname上 */
        // nodeHostname: string
        /**链签名 */
        gensisBlockSignature: string;
        // /**任务类型 */
        // type: import('../common').TASK_TYPE
        /**备用字段,不同类型的任务有不同的用处 */
        alternateField?: any;
        // /**任务参数 */
        // args: GetChild<ScheduledTaskArg, T>
        // /**任务状态 */
        // status: import('../common').TASK_STATUS
        /**任务执行条件,区块高度和时间 */
        execOn: {
            time: Date;
            height: number;
        };
        /**任务执行结果 */
        // result?: any
    } & GetChild<TaskExFields, T>;

    type ScheduledTask<T extends TaskTypeKey = any> = ScheduledTaskTemple<T> & ScheduledTaskRecord;

    // type ScheduledTask<T extends TaskTypeKey = any> = MixinType<SubScheduledTask<T>, GetChild<TaskExFields, T>>

    /**授权用密码 */
    type AuthorizationKey = {
        key: string;
    };

    /**授权记录 */
    type AuthorizeRecord = {
        /**请求者的上帝之眼用户名 */
        username: string;
        sequenceCode: string;
        orderNumber: string;
        /**目标账号 */
        target: string;
        status: import("../common").AUTHORIZE_STATUS;
        message: string;
    };

    /**节点管理配置 */
    type NodeManageConfig = {
        gensisBlockSignature: string;
        name: string;
        config: object;
        version: number;
    };

    /** 根据日期节点收益情况 */
    type NodeProfitInfo = {
        /**节点id */
        hostname: string;
        /**收益 */
        profit: string;
        /**收益时间 */
        profitTime: Date;
        gensisBlockSignature: string;
    };
    /** 链收益情况 */
    type NodeTotalProfitInfo = {
        /**收益 */
        profit: string;
        /** 链 */
        gensisBlockSignature: string;
    };
}

// type KoaContext = import('koa').ParameterizedContext & { apiTag: BFChainGodEyes.API_TAGS } & { userInfo?: BFChainGodEyes.UserInfo }
type MixinType<P, C> = Omit<P, keyof C> & C;
// type xxMixinType<P, C> = MixinType<P, C> &
//     {
//         [K in keyof C]: xxMixinType<P[K], C[K]>
//     }

type Apis = import("./api").Apis;
// type CustomKoaContext<T extends keyof Args> = xxMixinType<import('koa').ExtendableContext, Args[T]>
type CustomKoaContext<T extends keyof Apis> = MixinType<import("koa").ExtendableContext, Apis[T]> &
    {
        [K in keyof Apis[T] & keyof import("koa").ExtendableContext]: MixinType<import("koa").ExtendableContext[K], Apis[T][K]>;
    };
type KoaContext<T extends keyof Apis = "null"> = MixinType<CustomKoaContext<T>, { apiTag: BFChainGodEyes.API_TAGS }> & {
    userInfo?: BFChainGodEyes.UserInfo;
};

type KoaNext = import("koa").Next;
