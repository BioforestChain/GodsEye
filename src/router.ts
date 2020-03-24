// @ts-ignore
import KoaRouter from "koa-router";
import { defaultRst } from "./routes/default";
import { login } from "./routes/login";
import { logout } from "./routes/logout";
import { getHelp } from "./routes/help";
import { getUserInfo } from "./routes/userInfo";
import { setSystemDelegate } from "./routes/setSystemDelegateMulti";
import { unsetSystemDelegate } from "./routes/unsetSystemDelegateMulti";
import { setSystemKey } from "./routes/setSystemKey";

export const router: KoaRouter = new KoaRouter();
router
    .get(/^(?!\/api\/)/, defaultRst)
    .get("/api/help", getHelp)
    .post("/api/login", login)
    .get("/api/logout", logout)
    .get("/api/userInfo", getUserInfo)
    .post("/api/user/setSystemDelegateMutli", setSystemDelegate)
    .post("/api/user/unsetSystemDelegateMutli", unsetSystemDelegate)
    .post("/api/admin/setSystemKey", setSystemKey);
