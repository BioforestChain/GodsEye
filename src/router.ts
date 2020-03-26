// @ts-ignore
import KoaRouter from "koa-router";
import { defaultRst } from "./routes/default";
import { login } from "./routes/login";
import { logout } from "./routes/logout";
import { getHelp } from "./routes/help";
import { getUserInfo } from "./routes/userInfo";
import { setSystemDelegate } from "./routes/setSystemDelegateMulti";
import { unsetSystemDelegate } from "./routes/unsetSystemDelegateMulti";
import { SetSystemKey } from "./routes/setSystemKey";
import { Injectable } from "@bfchain/util";

@Injectable()
export class Router {
    router: KoaRouter = new KoaRouter();
    constructor(public setSystemKey:SetSystemKey) {
        this.router
            .get(/^(?!\/api\/)/, defaultRst)
            .get("/api/help", getHelp)
            .post("/api/login", login)
            .get("/api/logout", logout)
            .get("/api/userInfo", getUserInfo)
            .post("/api/user/setSystemDelegateMutli", setSystemDelegate)
            .post("/api/user/unsetSystemDelegateMutli", unsetSystemDelegate)
            .post("/api/admin/setSystemKey", this.setSystemKey.setSystemKey);
            // TODO 这里可以尝试研究一下使用修饰器来修饰每个用到的路由。
    }
}
