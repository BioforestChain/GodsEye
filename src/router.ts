// @ts-ignore
import KoaRouter from "koa-router";
import { Injectable } from "@bfchain/util";
import { uploadMiddleware } from "./middleware/upload";
import { CheckArgs } from "./middleware/checkArgs/checkArgs";
import { BaseOp } from "./routes/baseOp";
import { LocalOp } from "./routes/localOp";
import { RemoteOp } from "./routes/remoteOp";

@Injectable()
export class Router {
    private __koaRouter: KoaRouter = new KoaRouter();
    constructor(
        private __checkArgs: CheckArgs,
        private __baseOp: BaseOp,
        private __localOp: LocalOp,
        private __remoteOp: RemoteOp,
    ) {
        //todo __checkArgs应该注册为全局中间件,但是又要在uploadMiddleware之后,暂时这么处理,以后优化
        this.__koaRouter
            .get(/^(?!\/api\/)/, this.__baseOp.default)
            .get("/api/help", this.__checkArgs.middleware, this.__baseOp.help)
            .post("/api/login", this.__checkArgs.middleware, this.__baseOp.login)
            .get("/api/logout", this.__checkArgs.middleware, this.__baseOp.logout)
            .get("/api/userInfo", this.__checkArgs.middleware, this.__baseOp.userInfo)
            .get("/api/getNetType", this.__checkArgs.middleware, this.__baseOp.getNetType)
            .post("/api/shutDown", this.__checkArgs.middleware, this.__baseOp.shutDown)
            .get("/api/cancelShutDown", this.__checkArgs.middleware, this.__baseOp.cancelShutDown)
            .get("/api/version", this.__checkArgs.middleware, this.__localOp.getVersion)
            .put("/api/admin/version", this.__checkArgs.middleware, this.__localOp.updateVersion)
            .delete("/api/admin/version", this.__checkArgs.middleware, this.__localOp.deleteVersion)
            .get("/api/version/query", this.__checkArgs.middleware, this.__localOp.queryVersion)
            .get("/api/package", this.__checkArgs.middleware, this.__localOp.getPackage)
            .post(
                "/api/admin/upload",
                uploadMiddleware,
                this.__checkArgs.middleware,
                this.__localOp.postPackage,
            )
            .post("/api/admin/nodeInfo", this.__checkArgs.middleware, this.__localOp.insertNodeInfo)
            .put("/api/admin/nodeInfo", this.__checkArgs.middleware, this.__localOp.updateNodeInfo)
            .get("/api/admin/nodeInfo", this.__checkArgs.middleware, this.__localOp.queryNodeInfo)
            .delete(
                "/api/admin/nodeInfo",
                this.__checkArgs.middleware,
                this.__localOp.deleteNodeInfo,
            )
            .post(
                "/api/user/bindingAccount",
                this.__checkArgs.middleware,
                this.__remoteOp.bindingAccount,
            )
            .post(
                "/api/user/setSystemConfig",
                this.__checkArgs.middleware,
                this.__remoteOp.setSystemConfig,
            )
            .post(
                "/api/user/getSystemConfig",
                this.__checkArgs.middleware,
                this.__remoteOp.getSystemConfig,
            )
            .post(
                "/api/admin/setSystemKey",
                this.__checkArgs.middleware,
                this.__remoteOp.setSystemKey,
            )
            .put("/api/admin/nodeAdmin", this.__checkArgs.middleware, this.__remoteOp.setNodeAdmin)
            .post(
                "/api/admin/nodeAdmin",
                this.__checkArgs.middleware,
                this.__remoteOp.getNodeAdmin,
            );
    }

    getKoaRouter() {
        return this.__koaRouter;
    }
}
