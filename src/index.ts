import "./helpers/types";

export * from "./helpers";
export * from "./setSystemDelegateMulti";
export * from "./unsetSystemDelegateMulti";
export * from "./setSystemKey";
import Koa from "koa";
import serve from 'koa-static';
import * as path from "path";
import bodyparser from "koa-bodyparser";
import { router } from "./router";
import { genResult } from "./middleware/genResult";
import { checkAuthority } from "./middleware/checkAuthority";
import { checkToken } from "./middleware/checkToken";

const app = new Koa();

app.use(serve(path.resolve(__dirname, '../client')));
app.use(genResult);
app.use(bodyparser());

app.use(checkToken);
app.use(checkAuthority);
app.use(router.routes());
app.use(router.allowedMethods());

app.listen(3000, () => {
    console.log("http://127.0.0.1:3000");
});


