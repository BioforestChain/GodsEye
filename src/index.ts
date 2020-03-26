import "./helpers/types";
import { helper } from "./helpers/moduleMap";
import Koa from "koa";
import serve from "koa-static";
import * as path from "path";
import bodyparser from "koa-bodyparser";
import { Router } from "./router";
import { genResult } from "./middleware/genResult";
import { checkAuthority } from "./middleware/checkAuthority";
import { checkToken } from "./middleware/checkToken";
import { Injectable, Resolve } from "@bfchain/util";

@Injectable()
export class BFChainGodEyes {
    constructor(public router: Router) {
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
        app.use(this.router.router.routes());
        app.use(this.router.router.allowedMethods());

        app.listen(3000, () => {
            console.log("http://127.0.0.1:3000");
        });
    }
}

export const BFChainGodEyesBuilder = () => {
    const bfchainGodEyes = Resolve(BFChainGodEyes, helper.moduleMap);
    return bfchainGodEyes;
};
BFChainGodEyesBuilder();
