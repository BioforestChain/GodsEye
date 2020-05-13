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
import { GetVersion, QueryVersion, UpdateVersion, DeleteVersion } from "./routes/version";
import { InsertNodeInfo, UpdateNodeInfo, QueryNodeInfo, DeleteNodeInfo } from "./routes/nodeInfo";
import { GetPackage, PostPackage } from "./routes/package";
import { Injectable } from "@bfchain/util";
import { GetNetType } from "./routes/getNetType";
import { ShutDown } from "./routes/shutDown";
import { CancelShutDown } from "./routes/cancelShutDown";
import { uploadMiddleware } from "./middleware/upload";

@Injectable()
export class Router {
    private __koaRouter: KoaRouter = new KoaRouter();
    constructor(
        private __default: Default,
        private __help: Help,
        private __login: Login,
        private __logout: Logout,
        private __userInfo: UserInfo,
        private __setSystemConfig: SetSystemConfig,
        private __getSystemConfig: GetSystemConfig,
        private __bindingAccount: BindingAccount,
        private __setSystemKey: SetSystemKey,
        // private __getVersion: GetVersion,
        private __getVersion: GetVersion,
        private __getPackage: GetPackage,
        private __getNetType: GetNetType,
        private __shutDown: ShutDown,
        private __postPackage: PostPackage,
        private __cancelShutDown: CancelShutDown,
        private __queryVersion: QueryVersion,
        private __updateVersion: UpdateVersion,
        private __deleteVersion: DeleteVersion,
        private __insertNodeInfo: InsertNodeInfo,
        private __updateNodeInfo: UpdateNodeInfo,
        private __queryNodeInfo: QueryNodeInfo,
        private __deleteNodeInfo: DeleteNodeInfo,
    ) {
        this.__koaRouter
            .get(/^(?!\/api\/)/, this.__default.execute)
            .get("/api/help", this.__help.execute)
            .post("/api/login", this.__login.execute)
            .get("/api/logout", this.__logout.execute)
            .get("/api/userInfo", this.__userInfo.execute)
            .post("/api/user/bindingAccount", this.__bindingAccount.execute)
            .post("/api/user/setSystemConfig", this.__setSystemConfig.execute)
            .post("/api/user/getSystemConfig", this.__getSystemConfig.execute)
            .post("/api/admin/setSystemKey", this.__setSystemKey.execute)
            .get("/api/version", this.__getVersion.execute)
            .put("/api/admin/version", this.__updateVersion.execute)
            .delete("/api/admin/version", this.__deleteVersion.execute)
            .post("/api/admin/nodeInfo", this.__insertNodeInfo.execute)
            .put("/api/admin/nodeInfo", this.__updateNodeInfo.execute)
            .get("/api/admin/nodeInfo", this.__queryNodeInfo.execute)
            .delete("/api/admin/nodeInfo", this.__deleteNodeInfo.execute)
            .get("/api/version/query", this.__queryVersion.execute)
            .get("/api/package", this.__getPackage.execute)
            .get("/api/getNetType", this.__getNetType.execute)
            .post("/api/shutDown", this.__shutDown.execute)
            .post("/api/admin/upload", uploadMiddleware, this.__postPackage.execute)
            .get("/api/cancelShutDown", this.__cancelShutDown.execute);
    }

    getKoaRouter() {
        return this.__koaRouter;
    }
}
