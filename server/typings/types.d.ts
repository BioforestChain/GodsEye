declare namespace BFChainGodEyes {
    type LarkHelperEvent = { sendMsg: [string] }

    /** /conf/ip-delegate.json */
    type DelegateIpConfig = {
        [ip: string]: string[]
    }

    type RESPONSE_CODE = import('../common').RESPONSE_CODE

    type ResponseData = any

    type HTTP_METHODS = import('../common').HTTP_METHODS
    interface IAPIRouteEntry {
        urlOption: { method: HTTP_METHODS; path: string }
        handler: any
        version?: string
    }

    type ApiOption = { method: HTTP_METHODS; path: string; auth: number }

    type UserInfo = {
        /**邮箱 */
        email: string
        /**密码 */
        password: string
        /**名称 */
        name: string
        /**角色 */
        role: import('../common').ROLE
        /**状态 */
        status: import('../common').USER_STATUS
        /**uid */
        uid: string
        /**绑定的magic数组,管理员目前只有一个元素,超级管理员没有(空数组),节点管理员可有多个 */
        bindingMagics: string[]
    }

    /**验证码信息 */
    type VerificationCodeInfo = {
        /**邮箱 */
        email: string
        /**代码 */
        code: string
        /**创建时间 */
        createAt: Date
        /**验证码状态 */
        status: import('../common').VERIFICATION_CODE_STATUS
    }

    /**失效token */
    type InvalidUsersToken = { [uid: string]: Date }

    type NetTypeConfig = {
        /**网络类型 */
        netType: 'testnet' | 'mainnet'
    }
    /** /conf/baseConfig.json */
    type BaseConfig = {
        /**节点管理密码 */
        systemKey: string
        /**允许一个节点绑定多个身份 */
        allowMultiDelegate: boolean
        /**用户信息 */
        userInfo: UserInfo[]
        /**发邮件的配置 */
        mail: {
            host: string
            port: number
            user: string
            pass: string
        }
        /**端口号 */
        ports: {
            /**上帝之眼的https端口号 */
            httpsPort: number
            /**上帝之眼的http端口号 */
            httpPort: number
            /**mongodb端口号 */
            mongo: number
        }
        /**节点广播配置 */
        broadcast: {
            /**是否开启手动配置（默认关闭） */
            manual: boolean
            /**区块是否启用 */
            blockEnable: boolean
            /**事件是否启用 */
            trEnable: boolean
            /**受保护的节点数（外部无法访问的节点） */
            protectNum: number
            /**广播分组数 */
            groupNum: number
        }
        /**连接超时时间，毫秒 */
        timeout: number
        /**isOpenLarkEmit */
        isOpenLarkEmit: boolean
        mongoDb: {
            /**是否允许外部连接 */
            externalConnection: true
            user: {
                /**用户名 */
                user: string
                /**密码 */
                pwd: string
            }
            /**分页查询一次性最大查询条数 */
            limitPerQuery: number
            /**命令行分页查询一次性最大查询条数 */
            cmdLimitPerQuery: number
            /**分页插入一次性最大插入条数 */
            limitPerInsert: number
            /**数据路径 */
            dbPath: {
                win32: string
                linux: string
                darwin: string
                freebsd: string
                aix: string
            }
            /**日志路径 */
            logPath: {
                win32: string
                linux: string
                darwin: string
                freebsd: string
                aix: string
            }
            /**超时时间 */
            timeout: number
        }
    }

    type MongoConfigModel = {
        port: number
        user: {
            user: string
            pwd: string
        }
        mongoPath: string
        dbPath: string
        logPath: string
    }

    /**矿机api返回类型 */
    type ApiReturnType = { success: boolean; hostname: string; data?: any; port: number | undefined; message: string }

    /**矿机错误信息类型 */
    type FailInfoType = {
        hostname: string
        message: string
        code?: string
        uuid?: string
    }

    /**矿机api返回给客户端的数据 */
    type ApiRetData = {
        // /**状态码 */
        // code: RESPONSE_CODE
        /**自定义的消息 */
        // msg: string
        /**成功个数 */
        successCount: number
        /**失败个数 */
        failCount: number
        /**api调用成功后，节点返回的信息 */
        successInfo: any[]
        /**api调用失败后，节点返回的信息 */
        failInfo: FailInfoType[]
    }
    /**中间件接口 */
    interface MiddlewareInterface {
        /**返回中间件 */
        middleware(ctx: KoaContext, next?: KoaNext): Promise<void>
    }

    /**检查参数配置 */
    type RuleCheckOption = import('../middleware/checkArgs/ruleCheckOption').RuleCheckOption
    //  { checkFunctionArray: [(arg: any, ctx: KoaContext) => Promise<void>]; errCode?: RESPONSE_CODE; optional?: boolean }

    /**检查参数配置包装 */
    type RuleOption = {
        [key: string]: RuleCheckOption | RuleOption
    }

    /**节点信息 */
    type NodeInfo = {
        /**节点名称 */
        name?: string
        /**矿机添加人的uid */
        creator: string
        /**hostname */
        hostname: string
        /**节点管理密码 */
        password: string
        /**端口 */
        port: number
        magic: string
        bnid: string
        // createdAt: Date
        // updatedAt: Date
    }

    type NodeIdentity = {
        /**矿机添加人的uid */
        nodeCreator: string
        /**hostname */
        hostname: string
        /**加密后的私钥 */
        key: string
        /**地址 */
        address: string
        magic: string
        // status: import('../common').NODE_IDENTITY_STATUS
        // createdAt: Date
        // updatedAt: Date
    }

    // 配置参数
    type BasicSetSystemConfigParam = {
        autoVoteEnable?: boolean
        autoVoteNumberOfcheckTrsBlock?: number
        receiveVoteEnable?: boolean
        serverMarketEnable?: boolean
        interceptIllegalRequestEnable?: boolean
        untrestedTranEnable?: boolean
        fileLogLimit?: number
        minFeePerByte?: number
        remark?: string
        tradeLimitCount?: number
        consoleLogLevel?: number
        requestLimitEnable?: boolean
        requestLimitCount?: number
        flowRequestLimitCount?: number
        pingTimeout?: number
        isDirectBroadcast?: boolean
        directBroadcast?: { block: string[]; tr: string[] }
    }

    /**节点广播列表信息 */
    type BroadcastInfo = {
        blockEnable: boolean
        trEnable: boolean
        info: {
            [ip: string]: string[]
        }
    }

    /** 安装包文件 */
    type PackageFile = {
        name: string
        hash: string
        size: number
    }

    /** 版本信息 */
    type Version = {
        id: string
        version: string
        versionNumber: number
        use: import('../common').VERSION_USE
        packageType: import('../common').PACKAGE_TYPE
        versionType: import('../common').VERSION_TYPE
        height: number
        totalSize: string
        files: PackageFile[]
        os: import('../common').PACKAGE_OS
        content: string
        uploaderName: string
        magic:string
    }

    /**节点管理配置 */
    type NodeManageConfig = {
        magic: string
        name: string
        config: object
    }
}

declare namespace Upgrade {
    type I18n = {
        content: {
            'zh-Hans': string
            eng?: string
        }
        description: {
            'zh-Hans': string
            eng?: string
        }
    }

    type PackageFile = {
        name: string
        hash: string
        size: number
    }
}

type KoaContext = import('koa').ParameterizedContext & { apiTag: string } & { userInfo?: BFChainGodEyes.UserInfo }
type KoaNext = import('koa').Next
