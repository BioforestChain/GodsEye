import * as path from "path";
import * as fs from "fs";
import { Injectable } from "@bfchain/util";

// 环境
const args = process.argv.slice(1);
const serve = args.some(val => val === "--serve");

let indexHtml: string;
if (serve) {
    indexHtml = `
        <!DOCTYPE html>
        <html lang="zh-cmn-Hans">
        <head>
          <meta charset="utf-8">
          <title>上帝之眼</title>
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
          <script src="http://localhost:3001/polyfills.bundle.js"></script>
          <script src="http://localhost:3001/main.bundle.js"></script>
        </body>
        </html>
    `;
} else {
    const indexHtmlPath = path.join(__dirname, "../../client/index.html");
    indexHtml = fs.readFileSync(indexHtmlPath).toString();
}

/**
 * 返回默认页面
 */
@Injectable()
export class Default implements BFChainGodEyes.RouteInterface {
    constructor() {}

    execute = async (ctx: KoaContext) => {
        ctx.set("Cache-Control", "no-cache, no-store, must-revalidate");
        ctx.type = "text/html";
        ctx.body = indexHtml;
    };
}
