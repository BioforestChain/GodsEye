// @ts-ignore
import KoaRouter from "koa-router";
import { Default } from "./routes/default";
import { Login } from "./routes/login";
import { Logout } from "./routes/logout";
import { Help } from "./routes/help";
import { UserInfo } from "./routes/userInfo";
import { SetSystemDelegateMulti } from "./routes/setSystemDelegateMulti";
import { UnsetSystemDelegateMulti } from "./routes/unsetSystemDelegateMulti";
import { SetSystemKey } from "./routes/setSystemKey";
import { Injectable, Inject } from "@bfchain/util";

@Injectable()
export class Router {
    @Inject(Default)
    private __default!: Default;
    @Inject(Help)
    private __help!: Help;
    @Inject(Login)
    private __login!: Login;
    @Inject(Logout)
    private __logout!: Logout;
    @Inject(UserInfo)
    private __userInfo!: UserInfo;
    @Inject(SetSystemDelegateMulti)
    private __setSystemDelegate!: SetSystemDelegateMulti;
    @Inject(UnsetSystemDelegateMulti)
    private __unsetSystemDelegate!: UnsetSystemDelegateMulti;
    @Inject(SetSystemKey)
    private __setSystemKey!: SetSystemKey;
    private __koaRouter: KoaRouter = new KoaRouter();
    constructor() {
        this.__koaRouter
            .get(/^(?!\/api\/)/, this.__default.execute)
            .get("/api/help", this.__help.execute)
            .post("/api/login", this.__login.execute)
            .get("/api/logout", this.__logout.execute)
            .get("/api/userInfo", this.__userInfo.execute)
            .post("/api/user/setSystemDelegateMutli", this.__setSystemDelegate.execute)
            .post("/api/user/unsetSystemDelegateMutli", this.__unsetSystemDelegate.execute)
            .post("/api/admin/setSystemKey", this.__setSystemKey.execute);
    }

    getKoaRouter() {
        return this.__koaRouter;
    }
}
