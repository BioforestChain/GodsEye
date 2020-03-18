import "./helpers/types";

export * from "./helpers";

export * from "./initIpAndSecrets";
export * from "./setSystemDelegateMutli";
export * from "./unsetSystemDelegateMutli";
export * from "./setSystemKey";
import koa = require("koa");
import * as fs from "fs";
// import * as serve from "koa-static";
// import * as path from "path";

const app = new koa();

app.use(async (ctx: any) => {
  const buf = fs.readFileSync(process.cwd() + "/static/index.html");
  ctx.body = buf.toString();
});
app.listen(3000, () => {
  console.log("http://127.0.0.1:3000");
});
