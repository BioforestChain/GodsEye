import "./helpers/types";
import { helper } from "./helpers/moduleMap";
import Koa from "koa";
import serve from "koa-static";
import * as path from "path";
import bodyparser from "koa-bodyparser";
import { Router } from "./router";
import { GenResult } from "./middleware/genResult";
import { CheckAuthority } from "./middleware/checkAuthority";
import { CheckToken } from "./middleware/checkToken";
import { Injectable, Inject, Resolve } from "@bfchain/util";

@Injectable()
export class BFChainGodEyes {
    @Inject(Router)
    private __router!: Router;
    @Inject(GenResult)
    private __genResult!: GenResult;
    @Inject(CheckToken)
    private __checkToken!: CheckToken;
    @Inject(CheckAuthority)
    private __checkAuthority!: CheckAuthority;
    constructor() {
        const app = new Koa();
        const args = process.argv.slice(1);
        const isServe = args.some(val => val === "--serve");
        if (!isServe) {
            app.use(serve(path.resolve(__dirname, "../client")));
        }
        app.use(this.__genResult.middleware);
        app.use(bodyparser());

        app.use(this.__checkToken.middleware);
        app.use(this.__checkAuthority.middleware);
        const koaRouter = this.__router.getKoaRouter();
        app.use(koaRouter.routes());
        app.use(koaRouter.allowedMethods());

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
