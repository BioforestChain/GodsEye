// @ts-ignore
import KoaRouter from "koa-router";
import { Default } from "./routes/default";
import { Login } from "./routes/login";
import { Logout } from "./routes/logout";
import { Help } from "./routes/help";
import { UserInfo } from "./routes/userInfo";
import { SetSystemConfig } from "./routes/setSystemConfig";
import { GetSystemConfig } from "./routes/GetSystemConfig";
import { BindingAccount } from "./routes/bindingAccount";
import { SetSystemKey } from "./routes/setSystemKey";
import { Version } from "./routes/version";
import { NodeInfo } from "./routes/nodeInfo";
import { NodeAdminManager } from "./routes/nodeAdminManager";
import { Package } from "./routes/package";
import { Injectable } from "@bfchain/util";
import { GetNetType } from "./routes/getNetType";
import { ShutDown } from "./routes/shutDown";
import { CancelShutDown } from "./routes/cancelShutDown";
import { uploadMiddleware } from "./middleware/upload";
import { CheckArgs } from "./middleware/checkArgs/checkArgs";

@Injectable()
export class Router {
    private __koaRouter: KoaRouter = new KoaRouter();
    constructor(
        private __default: Default,
        private __checkArgs: CheckArgs,
        private __help: Help,
        private __login: Login,
        private __logout: Logout,
        private __userInfo: UserInfo,
        private __setSystemConfig: SetSystemConfig,
        private __getSystemConfig: GetSystemConfig,
        private __bindingAccount: BindingAccount,
        private __setSystemKey: SetSystemKey,
        private __version: Version,
        private __package: Package,
        private __getNetType: GetNetType,
        private __shutDown: ShutDown,
        private __cancelShutDown: CancelShutDown,
        private __nodeInfo: NodeInfo,
        private __nodeAdminManager: NodeAdminManager,
    ) {
        //todo __checkArgs应该注册为全局中间件,但是又要在uploadMiddleware之后,暂时这么处理,以后优化
        this.__koaRouter
            .get(/^(?!\/api\/)/, this.__default.execute)
            .get("/api/help", this.__checkArgs.middleware, this.__help.execute)
            .post("/api/login", this.__checkArgs.middleware, this.__login.execute)
            .get("/api/logout", this.__checkArgs.middleware, this.__logout.execute)
            .get("/api/userInfo", this.__checkArgs.middleware, this.__userInfo.execute)
            .post(
                "/api/user/bindingAccount",
                this.__checkArgs.middleware,
                this.__bindingAccount.execute,
            )
            .post(
                "/api/user/setSystemConfig",
                this.__checkArgs.middleware,
                this.__setSystemConfig.execute,
            )
            .post(
                "/api/user/getSystemConfig",
                this.__checkArgs.middleware,
                this.__getSystemConfig.execute,
            )
            .post(
                "/api/admin/setSystemKey",
                this.__checkArgs.middleware,
                this.__setSystemKey.execute,
            )
            .get("/api/version", this.__checkArgs.middleware, this.__version.getVersion)
            .put("/api/admin/version", this.__checkArgs.middleware, this.__version.updateVersion)
            .delete("/api/admin/version", this.__checkArgs.middleware, this.__version.deleteVersion)
            .post(
                "/api/admin/nodeInfo",
                this.__checkArgs.middleware,
                this.__nodeInfo.insertNodeInfo,
            )
            .put("/api/admin/nodeInfo", this.__checkArgs.middleware, this.__nodeInfo.updateNodeInfo)
            .get("/api/admin/nodeInfo", this.__checkArgs.middleware, this.__nodeInfo.queryNodeInfo)
            .delete(
                "/api/admin/nodeInfo",
                this.__checkArgs.middleware,
                this.__nodeInfo.deleteNodeInfo,
            )
            .put(
                "/api/admin/nodeAdmin",
                this.__checkArgs.middleware,
                this.__nodeAdminManager.setNodeAdmin,
            )
            .post(
                "/api/admin/nodeAdmin",
                this.__checkArgs.middleware,
                this.__nodeAdminManager.getNodeAdmin,
            )
            .get("/api/version/query", this.__checkArgs.middleware, this.__version.queryVersion)
            .get("/api/package", this.__checkArgs.middleware, this.__package.getPackage)
            .get("/api/getNetType", this.__checkArgs.middleware, this.__getNetType.execute)
            .post("/api/shutDown", this.__checkArgs.middleware, this.__shutDown.execute)
            .post(
                "/api/admin/upload",
                uploadMiddleware,
                this.__checkArgs.middleware,
                this.__package.postPackage,
            )
            .get("/api/cancelShutDown", this.__checkArgs.middleware, this.__cancelShutDown.execute);
    }

    getKoaRouter() {
        return this.__koaRouter;
    }
}
