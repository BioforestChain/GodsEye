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
import { myMongoDb } from './myMongoDb'
import compress from 'koa-compress'
import { UserDB } from './db/userDB'
import { CheckUserStatus } from './middleware/checkUserStatus'
import { GetUserFromToken } from './middleware/getUserFromToken'
import cors from '@koa/cors'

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
        app.use(compress({ filter: (content_type: any) => /text/i.test(content_type), threshold: 2048, flush: require('zlib').Z_SYNC_FLUSH }))
        app.use(async (ctx, next) => {
            ctx.compress = true
            await next()
        })
        app.use(
            cors({
                keepHeadersOnError: true,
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
        this.__userDB
            .saveFromConfig()
            .then(() => {
                app.listen(port, () => {
                    logger.printLog(`listening port: ${port}`)
                })
            })
            .catch(e => {
                if (e.code !== 11000) logger.error(e)
                app.listen(port, () => {
                    logger.printLog(`listening port: ${port}`)
                })
            })
    }
}

export const BFChainGodEyesBuilder = async () => {
    await myMongoDb.bootstrap().catch(err => {
        logger.error(err)
    })
    const bfchainGodEyes = Resolve(BFChainGodEyes, helper.moduleMap)
    return bfchainGodEyes
}
BFChainGodEyesBuilder()
