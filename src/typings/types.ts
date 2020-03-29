/** /conf/ip-delegate.json */
declare type DelegateIpConfig = {
    [ip: string]: string[];
};

declare type UserInfo = {
    /**账号 */
    user: string;
    /**密码 */
    password: string;
    /**权限 分user和admin */
    authority: string;
};
/** /conf/baseConfig.json */
declare type BaseConfig = {
    /**节点管理密码 */
    systemKey: string;
    /**允许一个节点绑定多个受托人 */
    allowMultiDelegate: boolean;
    /**用户信息 */
    userInfo: UserInfo[];
    /**端口号 */
    ports: {
        /**上帝之眼的端口号 */
        port: number;
        /**用于管理的链的端口号 */
        blockChainPort: number;
    };
    /**连接超时时间，毫秒 */
    timeout: number;
};

/**api返回类型 */
declare type ApiReturnType =
    | { success: true; ip: string; result: any }
    | { success: false; ip: string; error: { code: string; uuid: string } | Error };

/**错误信息类型 */
declare type FailInfoType = { ip: string; message: string; code?: string; uuid?: string };

/**api返回给客户端的数据 */
declare type ApiRetData = {
    /**状态码，1成功 0失败 */
    status: number;
    /**自定义的消息 */
    msg: string;
    /**api调用成功后，节点返回的信息 */
    succInfo?: any[];
    /**api调用失败后，节点返回的信息 */
    failInfo?: FailInfoType[];
};

declare type KoaContext = import("koa").ParameterizedContext;
declare type KoaNext = import("koa").Next;

/**中间件接口 */
declare interface MiddlewareInterface {
    /**返回中间件 */
    middleware(ctx: KoaContext, next?: KoaNext): Promise<void>;
}

/**路由接口 */
declare interface RouteInterface {
    /**路由的执行 */
    execute(ctx: KoaContext, next?: KoaNext): Promise<void>;
}

/**api接口 */
declare interface ApiInterface {
    /**api的执行 */
    execute(...data: any): Promise<ApiRetData>;
}
