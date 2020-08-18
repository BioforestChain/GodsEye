"use strict";

const koa = require("koa");
const fs = require("fs");
const https = require("https");
const serve = require("koa-static");
const app = new koa();
const enforceHttps = require("koa-sslify");
const options = {
  key: fs.readFileSync("./ssl/privatekey.pem"),
  cert: fs.readFileSync("./ssl/certificate.pem")
};
app.use(enforceHttps.default());
app.use(async (ctx, next) => {
    console.log('xxx');
    ctx.body = "hello world";
});
// app.use(serve("./static"));

https.createServer(options, app.callback()).listen(3001);
