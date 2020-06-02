// @ts-ignore
import KoaRouter from "koa-router";
import { Injectable } from "@bfchain/util";
import { CheckArgs } from "./middleware/checkArgs/checkArgs";
import { BaseOp } from "./routes/baseOp";
import { LocalOp } from "./routes/localOp";
import { RemoteOp } from "./routes/remoteOp";

@Injectable()
export class Router {
    private __koaRouter: KoaRouter = new KoaRouter();
    constructor(private __baseOp: BaseOp, private __localOp: LocalOp, private __remoteOp: RemoteOp) {
        //todo __checkArgs应该注册为全局中间件,但是又要在uploadMiddleware之后,暂时这么处理,以后优化
        this.__koaRouter
            .get(/^(?!\/api\/)/, this.__baseOp.default)
            .get("/api/help", this.__baseOp.help)
            .post("/api/login", this.__baseOp.login)
            .get("/api/logout", this.__baseOp.logout)
            .get("/api/userInfo", this.__baseOp.userInfo)
            .get("/api/getNetType", this.__baseOp.getNetType)
            .post("/api/shutDown", this.__baseOp.shutDown)
            .get("/api/cancelShutDown", this.__baseOp.cancelShutDown)
            .get("/api/version", this.__localOp.getVersion)
            .put("/api/admin/version", this.__localOp.updateVersion)
            .delete("/api/admin/version", this.__localOp.deleteVersion)
            .get("/api/version/query", this.__localOp.queryVersion)
            .get("/api/package", this.__localOp.getPackage)
            .post("/api/admin/upload", this.__localOp.postPackage)
            .post("/api/admin/nodeInfo", this.__localOp.insertNodeInfo)
            .put("/api/admin/nodeInfo", this.__localOp.updateNodeInfo)
            .get("/api/admin/nodeInfo", this.__localOp.queryNodeInfo)
            .delete("/api/admin/nodeInfo", this.__localOp.deleteNodeInfo)
            .post("/api/admin/nodeInfo/upload", this.__localOp.uploadNodeInfo)
            .post("/api/user/bindingAccount", this.__remoteOp.bindingAccount)
            .post("/api/user/setSystemConfig", this.__remoteOp.setSystemConfig)
            .post("/api/user/getSystemConfig", this.__remoteOp.getSystemConfig)
            .post("/api/admin/setSystemKey", this.__remoteOp.setSystemKey)
            .put("/api/admin/nodeAdmin", this.__remoteOp.setNodeAdmin)
            .post("/api/admin/nodeAdmin", this.__remoteOp.getNodeAdmin)
            .post("/api/admin/nodeAdmin/upload", this.__remoteOp.uploadNodeAdmin);
    }

    getKoaRouter() {
        return this.__koaRouter;
    }
}
