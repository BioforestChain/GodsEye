import { minify } from "html-minifier";
import path = require("path");
import fs = require("fs");
import { ParameterizedContext } from "koa";
import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";

const env = process.env.NODE_ENV || "development";
let indexHtml: string = minify(`
        <!DOCTYPE html>
        <html lang="zh-cmn-Hans">
        <head>
          <meta charset="utf-8">
          <title>god eyes</title>
          <base href="/">
          <meta name="viewport" content="viewport-fit=cover, width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no" />
          <link rel="icon" type="image/x-icon" href="assets/icon/favicon.ico" />
        </head>
        <script>
          // to fix some package like protobuf.js global is not defined
          global = self;
          globalThis = self;
        
          // to fix angular@8.1.2 ngDevMode is not defined
          var ngDevMode = false;
          var ngI18nClosureMode = false;
        
          // to fix angular not match typescript@3.6
          var __importDefault = (this && this.__importDefault) || function(mod) { return (mod && mod.__esModule) ? mod : { default: mod } };
        </script>
        <body>
          <app></app>
          <script src="//localhost:7000/polyfills.bundle.js"></script>
          <script src="//localhost:7000/main.bundle.js"></script>
        </body>
        </html>
    `, {
        caseSensitive: true,
        collapseWhitespace: true
    });
if (env !== "development") {
    let indexHtmlPath = path.join(process.cwd(), "/build/client/index.html");
    indexHtml = fs.readFileSync(indexHtmlPath).toString();
}

export const defaultRst = async (ctx: ParameterizedContext) => {
    ctx.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    ctx.type = 'text/html';
    ctx.body = wrapResult(STATUS_CODE.OK, "", indexHtml);
};