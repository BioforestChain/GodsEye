import Koa from 'koa'
import bodyparser from 'koa-bodyparser'
import { helper } from './helpers/moduleMap'
import { Router } from './router'
import { GenResult } from './middleware/genResult'
import { CheckAuthority } from './middleware/checkAuthority'
import { CheckToken } from './middleware/checkToken'
import { uploadMiddlewareManager } from './middleware/upload'
import { GetApiTag } from './middleware/getApiOption'
import { CheckArgs } from './middleware/checkArgs/checkArgs'
import { Injectable, Resolve } from '@bfchain/util'
import { configHelper } from './helpers/config/configHelper'
import { logger } from './logger'
import compress from 'koa-compress'
import { UserDB } from './db/userDB'
import { MongoClient } from './db/mongo/mongoClient'
import { CheckUserStatus } from './middleware/checkUserStatus'
import { GetUserFromToken } from './middleware/getUserFromToken'
import * as enforceHttps from 'koa-sslify'
import * as https from 'https'
import * as http from 'http'
import * as fs from 'fs'
import * as path from 'path'
import * as cluster from 'cluster'
import cors from '@koa/cors'
import * as os from 'os'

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
        private __getUserFromToken: GetUserFromToken
    ) {
        const app = new Koa()

        const options = {
            key: fs.readFileSync(path.resolve(process.cwd(), './ssl/privatekey.pem')),
            cert: fs.readFileSync(path.resolve(process.cwd(), './ssl/certificate.pem')),
        }

        //todo 不知道为啥没用
        // app.use(enforceHttps.default())
        app.use(compress({ filter: (content_type: any) => /text/i.test(content_type), threshold: 2048, flush: require('zlib').Z_SYNC_FLUSH }))
        app.use(async (ctx, next) => {
            ctx.compress = true
            await next()
        })
        app.use(
            cors({
                keepHeadersOnError: true,
                origin: '*'
            })
        )
        app.use(this.__genResult.middleware)
        app.use(this.__getApiTag.middleware)
        app.use(bodyparser())
        app.use(uploadMiddlewareManager)

        app.use(this.__checkToken.middleware)
        /**将用户信息写入ctx  */
        app.use(this.__getUserFromToken.middleware)
        app.use(this.__checkUserStatus.middleware)
        app.use(this.__checkAuthority.middleware)
        app.use(this.__checkArgs.middleware)
        const koaRouter = this.__router.getKoaRouter()
        app.use(koaRouter.routes())
        app.use(koaRouter.allowedMethods())
        const port = configHelper.baseConfig.ports.port
        //把配置中的用户插入到数据库,重复的可能会报错,但是问题不大
        this.__userDB.saveFromConfig().then(() => {
            https.createServer(options, app.callback()).listen(port)
            // app.listen(port + 1000, () => {
            //     logger.printLog(`listening port: ${port + 1000}`)
            // })
            http.createServer(app.callback()).listen(Number(port) + 100)
        })
        // .catch(e => {
        //     if (e.code !== 11000) logger.error(e)
        //     // app.listen(port + 1000, () => {
        //     //     logger.printLog(`listening port: ${port + 1000}`)
        //     // })

        //     http.createServer(app.callback()).listen(3011)
        //     // https.createServer(options, app.callback()).listen(port)
        // })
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
;(async () => {
    const { MyMongoDb } = require('./myMongoDb')
    await new MyMongoDb().bootstrap().catch((err: any) => {
        logger.error(err)
        throw err
    })
    const mongoClient = new MongoClient()
    await mongoClient.connect()
    helper.moduleMap.set('mongoClient', mongoClient)
    Resolve(BFChainGodEyes, helper.moduleMap)
})()
