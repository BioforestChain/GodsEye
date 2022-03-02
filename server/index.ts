//---打包修改项----
// process.env.NODE_ENV = 'prod' //注释此项为开发环境
process.env.NODE_ENV = process.env.NODE_ENV || "dev";

//飞书推送群
process.env.LARK_GROUP = "test"; //注释此项为正式网络
//common修改版本号
//---------

import Koa from "koa";
import bodyparser from "koa-bodyparser";
import cors from "@koa/cors";
import compress from "koa-compress";
import * as https from "https";
import * as http from "http";
import * as fs from "fs";
import * as path from "path";
// import * as os from 'os'
// import * as cluster from 'cluster'
// import * as enforceHttps from 'koa-sslify'
import { TaskManager } from "./helpers/task/taskManager";
// import { NodeProfitTaskManager } from './helpers/nodeProfit/nodeProfitTaskManager'
import { helper } from "./helpers/moduleMap";
import { Router } from "./router";
import { Injectable, Resolve } from "@bfchain/util";
import { configHelper } from "./helpers/config/configHelper";
import serve from "koa-static";
import { logger } from "./logger";
import { UserDB } from "./db/userDB";
import { MongoClient } from "./db/mongo/mongoClient";
import { GenResult } from "./middleware/genResult";
import { CheckAuthority } from "./middleware/checkAuthority";
import { CheckToken } from "./middleware/checkToken";
import { uploadMiddlewareManager } from "./middleware/upload";
import { GetApiTag } from "./middleware/getApiOption";
import { CheckArgs } from "./middleware/checkArgs/checkArgs";
import { CheckUserStatus } from "./middleware/checkUserStatus";
import { GetUserFromToken } from "./middleware/getUserFromToken";
import { BaseUtil } from "./helpers/utils";
import { ProcessStartCheck } from "./helpers/processStartCheck";
import { NodeMonitor } from "./helpers/nodeMonitor/nodeMonitor";
import { PatchHelper } from "./helpers/dataUpgradeHelper";

@Injectable()
export class BFChainGodEyes {
    constructor(
        private __router: Router,
        private __genResult: GenResult,
        private __checkToken: CheckToken,
        private __checkAuthority: CheckAuthority,
        private __getApiTag: GetApiTag,
        private __userDB: UserDB,
        private __checkArgs: CheckArgs,
        private __checkUserStatus: CheckUserStatus,
        private __getUserFromToken: GetUserFromToken,
        private __baseUtil: BaseUtil,
        private __taskManager: TaskManager,
        /**暂时不使用 */
        // private __nodeProfitTaskManager: NodeProfitTaskManager,
        private __nodeMonitor: NodeMonitor
    ) {
        const app = new Koa();

        this.__baseUtil.forceMkdir(configHelper.chainDataPath);
        this.__baseUtil.forceMkdir(configHelper.apkPath);

        if (configHelper.baseConfig.turnOnStaticServer && process.env.NODE_ENV !== "prod") {
            app.use(serve(path.resolve(__dirname, "../www")));
        }
        //todo 不知道为啥没用
        // app.use(enforceHttps.default())
        app.use(compress({ filter: (content_type: any) => /text/i.test(content_type), threshold: 2048, flush: require("zlib").Z_SYNC_FLUSH }));
        app.use(async (ctx, next) => {
            ctx.compress = true;
            await next();
        });
        app.use(
            cors({
                keepHeadersOnError: true,
                origin: "*",
            })
        );
        app.use(this.__genResult.middleware);
        app.use(this.__getApiTag.middleware);
        app.use(bodyparser());
        app.use(uploadMiddlewareManager);

        app.use(this.__checkToken.middleware);
        /**将用户信息写入ctx  */
        app.use(this.__getUserFromToken.middleware);
        app.use(this.__checkUserStatus.middleware);
        app.use(this.__checkAuthority.middleware);
        app.use(this.__checkArgs.middleware);
        const koaRouter = this.__router.getKoaRouter();
        app.use(koaRouter.routes());
        app.use(koaRouter.allowedMethods());
        const { httpsPort, httpPort } = configHelper.baseConfig.ports;
        //启动计划任务
        this.__taskManager.init().catch((e) => {
            logger.error(`init taskManager error:`, e);
        });
        //启动节点权益计算
        // this.__nodeProfitTaskManager.init().catch((e) => {
        //     logger.error(`init nodeProfitTaskManager error:`, e)
        // })
        //启动节点监控
        this.__nodeMonitor.start();
        //把配置中的用户插入到数据库
        this.__userDB.saveFromConfig().then(() => {
            //根据配置启动服务器
            switch (configHelper.baseConfig.httpOrHttps) {
                case "http": {
                    http.createServer(app.callback()).listen(httpPort);
                    logger.info(`server start! http port:${httpPort}, NODE_ENV:${process.env.NODE_ENV}`);
                    break;
                }
                case "https": {
                    const httpsOptions = {
                        key: fs.readFileSync(path.resolve(process.cwd(), "./ssl/privatekey.pem")),
                        cert: fs.readFileSync(path.resolve(process.cwd(), "./ssl/certificate.pem")),
                    };
                    https.createServer(httpsOptions, app.callback()).listen(httpsPort);
                    logger.info(`server start! https port:${httpsPort}, NODE_ENV:${process.env.NODE_ENV}`);
                    break;
                }
                case "both": {
                    const httpsOptions = {
                        key: fs.readFileSync(path.resolve(process.cwd(), "./ssl/privatekey.pem")),
                        cert: fs.readFileSync(path.resolve(process.cwd(), "./ssl/certificate.pem")),
                    };
                    https.createServer(httpsOptions, app.callback()).listen(httpsPort);
                    http.createServer(app.callback()).listen(httpPort);
                    logger.info(`server start! http port:${httpPort}, https port:${httpsPort}, NODE_ENV:${process.env.NODE_ENV}`);
                    break;
                }
                default: {
                    http.createServer(app.callback()).listen(httpPort);
                    logger.info(`server start! http port:${httpPort}, NODE_ENV:${process.env.NODE_ENV}`);
                }
            }
        });
    }
}

// ;(async () => {
//     if (cluster.isMaster) {
//         logger.info('master go')
//         const maxWorker = 4
//         const { MyMongoDb } = require('./myMongoDb')
//         await new MyMongoDb().bootstrap().catch((err: any) => {
//             logger.error(err)
//             throw err
//         })
//         for (let i = 0; i < Math.min(os.cpus().length, maxWorker); i++) {
//             const worker = cluster.fork()
//             logger.info(`worker ${worker.id} running`)
//         }
//         // cluster.on('exit', (worker, code, signal) => {
//         //     logger.info(`worker ${worker.id} exit by code ${code} signal ${signal}`)
//         //     const newWorker = cluster.fork()
//         //     logger.info(`newWorker ${newWorker.id} running`)
//         // })
//     } else {
//         const mongoClient = new MongoClient()
//         await mongoClient.connect()
//         helper.moduleMap.set('mongoClient', mongoClient)
//         const bfchainGodEyes = Resolve(BFChainGodEyes, helper.moduleMap)
//     }
// })()
(async () => {
    //start check
    const processStartCheck = new ProcessStartCheck();
    try {
        await processStartCheck.checkConfigUser();
    } catch (e) {
        logger.error(e.message);
        setTimeout(() => {
            process.exit();
        }, 5000);
        return;
    }
    //-----
    const { MyMongoDb } = require("./myMongoDb");
    await new MyMongoDb().bootstrap().catch((err: any) => {
        logger.error(err);
        throw err;
    });
    const mongoClient = new MongoClient();
    await mongoClient.connect();
    helper.moduleMap.set("mongoClient", mongoClient);
    const patch = Resolve(PatchHelper, helper.moduleMap);
    await patch.upgrade();
    Resolve(BFChainGodEyes, helper.moduleMap);
})();
