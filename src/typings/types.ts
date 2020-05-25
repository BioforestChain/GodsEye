declare namespace BFChainGodEyes {
    type LarkHelperEvent = { sendMsg: [string] };

    /** /conf/ip-delegate.json */
    type DelegateIpConfig = {
        [ip: string]: string[];
    };

    type UserInfo = {
        /**账号 */
        user: string;
        /**密码 */
        password: string;
        /**用户名称 */
        name: string;
        /**权限 分user和admin */
        authority: string;
    };
    type NetTypeConfig = {
        /**网络类型 */
        netType: "testnet" | "mainnet";
    };
    /** /conf/baseConfig.json */
    type BaseConfig = {
        /**节点管理密码 */
        systemKey: string;
        /**允许一个节点绑定多个身份 */
        allowMultiDelegate: boolean;
        /**用户信息 */
        userInfo: UserInfo[];
        /**端口号 */
        ports: {
            /**上帝之眼的端口号 */
            port: number;
            /**用于管理的链的端口号 */
            blockChainPort: number;
            /**mongodb端口号 */
            mongo: number;
        };
        /**节点广播配置 */
        broadcast: {
            /**是否开启手动配置（默认关闭） */
            manual: boolean;
            /**区块是否启用 */
            blockEnable: boolean;
            /**事件是否启用 */
            trEnable: boolean;
            /**受保护的节点数（外部无法访问的节点） */
            protectNum: number;
            /**广播分组数 */
            groupNum: number;
        };
        /**连接超时时间，毫秒 */
        timeout: number;
        /**isOpenLarkEmit */
        isOpenLarkEmit: boolean;
        mongoDb: {
            /**是否允许外部连接 */
            externalConnection: true;
            user: {
                /**用户名 */
                user: string;
                /**密码 */
                pwd: string;
            };
            /**分页查询一次性最大查询条数 */
            limitPerQuery: number;
            /**命令行分页查询一次性最大查询条数 */
            cmdLimitPerQuery: number;
            /**分页插入一次性最大插入条数 */
            limitPerInsert: number;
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

    /**api返回类型 */
    type ApiReturnType =
        | { success: true; ip: string; result: any }
        | { success: false; ip: string; error: { code: string; uuid: string } | Error };

    /**错误信息类型 */
    type FailInfoType = { ip: string; message: string; code?: string; uuid?: string };

    /**api返回给客户端的数据 */
    type ApiRetData = {
        /**状态码，1成功 0失败 */
        status: number;
        /**自定义的消息 */
        msg: string;
        /**api调用成功后，节点返回的信息 */
        succInfo?: any[];
        /**api调用失败后，节点返回的信息 */
        failInfo?: FailInfoType[];
    };
    /**中间件接口 */
    interface MiddlewareInterface {
        /**返回中间件 */
        middleware(ctx: KoaContext, next?: KoaNext): Promise<void>;
    }

    /**路由接口
     * FIXME 这里实现的interface和没写没什么区别。
     */
    interface RouteInterface {
        /**路由的执行 */
        // execute(ctx: KoaContext, next?: KoaNext): Promise<void>;
    }

    /**api接口 */
    interface ApiInterface {
        /**api的执行 */
        execute(...data: any): Promise<ApiRetData>;
    }

    // 配置参数
    type BasicSetSystemConfigParam = {
        autoVoteEnable?: boolean;
        autoVoteNumberOfcheckTrsBlock?: number;
        receiveVoteEnable?: boolean;
        serverMarketEnable?: boolean;
        interceptIllegalRequestEnable?: boolean;
        untrestedTranEnable?: boolean;
        fileLogLimit?: number;
        minFeePerByte?: number;
        remark?: string;
        tradeLimitCount?: number;
        consoleLogLevel?: number;
        requestLimitEnable?: boolean;
        requestLimitCount?: number;
        flowRequestLimitCount?: number;
        pingTimeout?: number;
        isDirectBroadcast?: boolean;
        directBroadcast?: { block: string[]; tr: string[] };
    };

    /**节点广播列表信息 */
    type BroadcastInfo = {
        blockEnable: boolean;
        trEnable: boolean;
        info: { [ip: string]: string[] };
    };
}

declare namespace Upgrade {
    /** 版本信息 */
    type Version = {
        ip: string;
        version: string;
        versionNumber: number;
        use: number;
        type: number;
        height: string;
        totalSize: string;
        incSize: string;
        downloaded: boolean;
        install: number;
        upgradeMode: number;
        upgrading: boolean;
        files: PackageFile[];
        i18n: I18n;
    };

    type I18n = {
        content: {
            "zh-Hans": string;
            eng?: string;
        };
        description: {
            "zh-Hans": string;
            eng?: string;
        };
    };

    type PackageFile = {
        name: string;
        hash: string;
        size: number;
    };
}

type KoaContext = import("koa").ParameterizedContext;
type KoaNext = import("koa").Next;
