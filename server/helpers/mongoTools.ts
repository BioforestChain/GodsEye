import { Injectable } from '@bfchain/util'
import { exec } from 'child_process'
import { configHelper } from './config/configHelper'
import { MONGODB_ROOT_PATH } from '../common'
import * as fs from 'fs'
import * as path from 'path'
import { logger } from '../logger'

@Injectable()
export class MongoTools {
    private _isRunningCmd: boolean = false
    mongoConfig: { mongoPath: string; port: number; user: string; pwd: string }
    constructor() {
        let mongoPath = ''
        switch (process.platform) {
            case 'win32':
                mongoPath = path.join(MONGODB_ROOT_PATH, 'win')
                break
            case 'linux':
                mongoPath = path.join(MONGODB_ROOT_PATH, 'linux')
                break
            case 'darwin':
                mongoPath = path.join(MONGODB_ROOT_PATH, 'darwin')
                break
            default:
                throw new Error(`Unsupport platform:${process.platform}`)
        }
        this.mongoConfig = {
            mongoPath,
            port: configHelper.baseConfig.ports.mongo,
            user: configHelper.baseConfig.mongoDb.user.user,
            pwd: configHelper.baseConfig.mongoDb.user.pwd,
        }
    }
    /**
     * 执行相应的命令
     *
     * @param cmd
     */
    private _runExec(cmd: string): Promise<string | undefined> {
        return new Promise((resolve, reject) => {
            if (this._isRunningCmd) {
                return
            }
            this._isRunningCmd = true
            exec(cmd, (err, stdout, stderr) => {
                this._isRunningCmd = false
                if (err) {
                    return reject(err)
                }
                resolve(stdout)
            })
        })
    }

    /**
     * 导入mongo数据
     * @param databaseName
     * @param restorePath
     */
    async mongoRestore(databaseName: string, restorePath: string) {
        logger.debug('begin restore mongo data')
        if (!fs.existsSync(restorePath)) {
            throw new Error(`Restore path not exist ${restorePath}`)
        }
        // 导入前删除同名数据库
        await this._mongoDropDatabase(databaseName)
        const cmd = `"${this.mongoConfig.mongoPath}/mongorestore" --port ${this.mongoConfig.port} -d ${databaseName} -u ${this.mongoConfig.user} -p ${this.mongoConfig.pwd} --authenticationDatabase admin ${restorePath}`
        await this._runExec(cmd)
        logger.info(`导入数据 ${databaseName} 完成`)
    }

    /**
     * 删除mongo数据库(没事别乱调)
     * @param databaseName
     */
    private async _mongoDropDatabase(databaseName: string) {
        const cmd = `"${this.mongoConfig.mongoPath}/mongo" --port ${this.mongoConfig.port} --eval "db.getSiblingDB('${databaseName}').dropDatabase()" -u ${this.mongoConfig.user} -p ${this.mongoConfig.pwd} --authenticationDatabase admin`
        await this._runExec(cmd)
        logger.info(`删除数据库 ${databaseName} 完成`)
    }
}
