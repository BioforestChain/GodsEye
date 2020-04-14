// @ts-ignore
import KoaRouter from "koa-router";
import { Default } from "./routes/default";
import { Login } from "./routes/login";
import { Logout } from "./routes/logout";
import { Help } from "./routes/help";
import { UserInfo } from "./routes/userInfo";
import { SetSystemConfig } from "./routes/setSystemConfig";
import { GetSystemConfig } from "./routes/GetSystemConfig";
import { SetSystemDelegateMulti } from "./routes/setSystemDelegateMulti";
import { UnsetSystemDelegateMulti } from "./routes/unsetSystemDelegateMulti";
import { SetSystemKey } from "./routes/setSystemKey";
// import { GetVersion } from "./routes/getVersion";
import { Injectable } from "@bfchain/util";
import { GetNetType } from "./routes/getNetType";
import { ShutDown } from "./routes/shutDown";
import { CancelShutDown } from "./routes/cancelShutDown";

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
        private __setSystemDelegate: SetSystemDelegateMulti,
        private __unsetSystemDelegate: UnsetSystemDelegateMulti,
        private __setSystemKey: SetSystemKey,
        // private __getVersion: GetVersion,
        private __getNetType: GetNetType,
        private __shutDown: ShutDown,
        private __cancelShutDown: CancelShutDown,
    ) {
        this.__koaRouter
            .get(/^(?!\/api\/)/, this.__default.execute)
            .get("/api/help", this.__help.execute)
            .post("/api/login", this.__login.execute)
            .get("/api/logout", this.__logout.execute)
            .get("/api/userInfo", this.__userInfo.execute)
            .post("/api/user/setSystemDelegateMutli", this.__setSystemDelegate.execute)
            .post("/api/user/unsetSystemDelegateMutli", this.__unsetSystemDelegate.execute)
            .post("/api/user/setSystemConfig", this.__setSystemConfig.execute)
            .post("/api/user/getSystemConfig", this.__getSystemConfig.execute)
            .post("/api/admin/setSystemKey", this.__setSystemKey.execute)
            // .get("/api/user/getVersion", this.__getVersion.execute)
            .get("/api/getNetType", this.__getNetType.execute)
            .post("/api/shutDown", this.__shutDown.execute)
            .get("/api/cancelShutDown", this.__cancelShutDown.execute);
    }

    getKoaRouter() {
        return this.__koaRouter;
    }
}
