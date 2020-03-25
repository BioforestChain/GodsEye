import "./helpers/types";
import { helper } from "./helpers/moduleMap";
const moduleMap = helper.moduleMap;
import Koa from "koa";
import serve from "koa-static";
import * as path from "path";
import bodyparser from "koa-bodyparser";
import { router } from "./router";
import { genResult } from "./middleware/genResult";
import { checkAuthority } from "./middleware/checkAuthority";
import { checkToken } from "./middleware/checkToken";

const app = new Koa();
const args = process.argv.slice(1);
const isServe = args.some(val => val === "--serve");
if (!isServe) {
    app.use(serve(path.resolve(__dirname, "../client")));
}
app.use(genResult);
app.use(bodyparser());

app.use(checkToken);
app.use(checkAuthority);
app.use(router.routes());
app.use(router.allowedMethods());

app.listen(3000, () => {
    console.log("http://127.0.0.1:3000");
});
