import * as path from "path";
import Koa from "koa";
import serve from "koa-static";
import bodyparser from "koa-bodyparser";
import { helper } from "./helpers/moduleMap";
import { Router } from "./router";
import { GenResult } from "./middleware/genResult";
import { CheckAuthority } from "./middleware/checkAuthority";
import { CheckToken } from "./middleware/checkToken";
import { uploadMiddlewareManager } from "./middleware/upload";
import { CheckArgs } from "./middleware/checkArgs/checkArgs";
import { Injectable, Resolve } from "@bfchain/util";
import { configHelper } from "./helpers/config/configHelper";
import { logger } from "./logger";
import { MyMongoDb } from "./myMongoDb";
import compress from "koa-compress";
import { UserDB } from "./db/userDB";
import { baseUtil } from "./helpers/utils";
import { CLIENT_PATH } from "./common";

@Injectable()
export class BFChainGodEyes {
    constructor(
        private __router: Router,
        private __genResult: GenResult,
        private __checkToken: CheckToken,
        private __checkAuthority: CheckAuthority,
        private __userDB: UserDB,
        private __checkArgs: CheckArgs,
    ) {
        const app = new Koa();
        app.use(compress({ filter: (content_type: any) => /text/i.test(content_type), threshold: 2048, flush: require("zlib").Z_SYNC_FLUSH }));
        app.use(async (ctx, next) => {
            ctx.compress = true;
            await next();
        });
        const args = process.argv.slice(1);
        const isServe = args.some(val => val === "--serve");
        if (!isServe) {
            logger.info(serve(baseUtil.slash(CLIENT_PATH.assets)));
            app.use(serve(baseUtil.slash(CLIENT_PATH.assets)));
        }
        app.use(this.__genResult.middleware);
        app.use(bodyparser());

        app.use(this.__checkToken.middleware);
        app.use(this.__checkAuthority.middleware);
        app.use(uploadMiddlewareManager);
        app.use(this.__checkArgs.middleware);
        const koaRouter = this.__router.getKoaRouter();
        app.use(koaRouter.routes());
        app.use(koaRouter.allowedMethods());
        const port = configHelper.baseConfig.ports.port;
        //把配置中的用户插入到数据库,重复的可能会报错,但是问题不大
        this.__userDB
            .saveFromConfig()
            .then(() => {
                app.listen(port, () => {
                    logger.printLog(`listening port: ${port}`);
                });
            })
            .catch(e => {
                if (e.code !== 11000) logger.error(e);
                app.listen(port, () => {
                    logger.printLog(`listening port: ${port}`);
                });
            });
    }
}

export const BFChainGodEyesBuilder = async () => {
    const myMongoDb = new MyMongoDb();
    await myMongoDb.bootstrap().catch(err => {
        logger.error(err);
    });
    const bfchainGodEyes = Resolve(BFChainGodEyes, helper.moduleMap);
    return bfchainGodEyes;
};
BFChainGodEyesBuilder();
