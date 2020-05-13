import * as path from "path";
import Koa from "koa";
import serve from "koa-static";
import bodyparser from "koa-bodyparser";
import { helper } from "./helpers/moduleMap";
import { Router } from "./router";
import { GenResult } from "./middleware/genResult";
import { CheckAuthority } from "./middleware/checkAuthority";
import { CheckToken } from "./middleware/checkToken";
import { Injectable, Resolve } from "@bfchain/util";
import { ConfigHelper } from "./helpers/config/configHelper";
import { MongoHelper } from "./helpers/mongoHelpers/mongoHelper";
import { UserHelper } from "./helpers/userhelper";
import { logger } from "./logger";
import { MyMongoDb } from "./myMongoDb";
import compress from "koa-compress";
import { dictHelper } from "./helpers/msgDictHelper";
import { CheckArgs } from "./middleware/checkArgs/checkArgs";

@Injectable()
export class BFChainGodEyes {
    constructor(
        private __router: Router,
        private __genResult: GenResult,
        private __checkToken: CheckToken,
        private __checkAuthority: CheckAuthority,
        private __configHelper: ConfigHelper,
        private __userHelper: UserHelper,
        private __mongoHelper: MongoHelper,
        private __checkArgs: CheckArgs,
    ) {
        const app = new Koa();
        app.use(
            compress({
                filter: (content_type: any) => /text/i.test(content_type),
                threshold: 2048,
                flush: require("zlib").Z_SYNC_FLUSH,
            }),
        );
        app.use(async (ctx, next) => {
            ctx.compress = true;
            await next();
        });
        const args = process.argv.slice(1);
        const isServe = args.some(val => val === "--serve");
        if (!isServe) {
            app.use(serve(path.resolve(__dirname, "../client")));
        }
        app.use(this.__genResult.middleware);
        app.use(bodyparser());

        app.use(this.__checkToken.middleware);
        app.use(this.__checkAuthority.middleware);
        app.use(this.__checkArgs.middleware);
        const koaRouter = this.__router.getKoaRouter();
        app.use(koaRouter.routes());
        app.use(koaRouter.allowedMethods());
        const port = this.__configHelper.baseConfig.ports.port;
        //把配置中的用户插入到数据库,重复的可能会报错,但是问题不大
        this.__userHelper
            .insertUserFromConfig()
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
    // 初始化字典文件
    let dictFile: any;
    try {
        dictFile = require(`${process.cwd()}/conf/dict.json`);
    } catch (e) {
        logger.error("Error reading dict.json file");
    }
    dictHelper.init(dictFile);
    const bfchainGodEyes = Resolve(BFChainGodEyes, helper.moduleMap);
    return bfchainGodEyes;
};
BFChainGodEyesBuilder();
