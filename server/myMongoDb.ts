import * as childProcess from 'child_process'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'
import mongoose from 'mongoose'
import { sleep, cacheGetter } from '@bfchain/util'
import { logger } from './logger'
import { configHelper } from './helpers/config/configHelper'
import { treeKill } from './helpers/utils'
import * as request from 'request'
import { baseUtil } from './helpers/utils'
import { MONGODB_ROOT_PATH } from './common'
import { BFChainGodEyes } from './typings/types'
const { exec, spawn } = childProcess
const platform = os.platform()
const i18n = {
    __: (content: { code: number; phrase: string }, options?: {}) => {
        return content.phrase
    },
}

export class MyMongoDb {
    private mongoConfig: BFChainGodEyes.MongoConfigModel
    externalConnection: boolean
    /**数据库文件路径 */
    realDbPath: string
    /**数据库日志路径 */
    realLogPath: string
    /**数据库访问命令 */
    MongoHttpUrl: string
    /**有验证启动数据库服务命令 */
    startMongoWithAuthCmd: { command: string; args: string[] }
    /**无验证启动数据库服务命令 */
    startMongoWithoutAuthCmd: { command: string; args: string[] }
    /**停止数据库服务命令 */
    shutdownMongoCmd: { command: string; args: string[] }
    /**创建 user 账户命令 */
    createUserCmd: string
    /**获取 mongo 版本号命令 */
    getMongoVersionCmd: string
    /**验证 user 账户是否存在命令 */
    accountExistCmd: string
    /**验证 user 密码是否正确命令 */
    rightPasswordCmd: string
    mongoDbUrl = configHelper.mongoDbPath
    mongoTimeout = configHelper.baseConfig.mongoDb.timeout
    isShutdowning = false
    isRunningCmd = false
    private mongoConnection: mongoose.Connection | undefined
    /**是否拒绝执行 startMongoServer (比如已有mongoserver在运行) */
    private _isRefuseExecStart = false
    /**触发关闭信号后最多x秒就要关闭项目 */
    private _closeRetryTimes: number = 5000
    private _mongoProcess: childProcess.ChildProcess | undefined = undefined
    /**mongo关闭后是否需要重启mongo,如果主程序退出运行则为false */
    private _isNeedRestartMongo: boolean = true
    private isEmitClose: boolean = false

    constructor(private retryTimes: number = Infinity, private delayTime: number = 2) {
        process.on('exit', async () => {
            logger.debug('exit ......')
            // 当进程退出时, 把我们启动的mongo给关了。
            this._isNeedRestartMongo = false
            await this.closeMongoAndProject('SIGINT')
        })
        process.on('SIGINT', async () => {
            logger.debug('SIGINT ......')
            await this.closeMongoAndProject('SIGINT')
        })
        process.on('SIGHUP', async () => {
            logger.debug('SIGHUP ......')
            await this.closeMongoAndProject('SIGHUP')
        })
        process.on('SIGTERM', async (signal) => {
            logger.debug('SIGTERM ......')
            await this.closeMongoAndProject('SIGTERM')
        })
        const mongoRootPath = MONGODB_ROOT_PATH
        const appConfig = configHelper.baseConfig
        const appMongoConfig = appConfig.mongoDb
        this.mongoConfig = {
            port: appConfig.ports.mongo,
            user: appMongoConfig.user,
            mongoPath: '',
            dbPath: '',
            logPath: '',
        }

        this.externalConnection = appMongoConfig.externalConnection

        const { dbPath, logPath } = appMongoConfig
        switch (platform) {
            case "win32":
                this.mongoConfig.mongoPath = `${mongoRootPath}\\win\\`;
                this.mongoConfig.dbPath = dbPath.win32;
                this.mongoConfig.logPath = logPath.win32;
                break;
            case "linux":
                this.mongoConfig.mongoPath = `${mongoRootPath}/linux/`;
                this.mongoConfig.dbPath = dbPath.linux;
                this.mongoConfig.logPath = logPath.linux;
                break;
            case "darwin":
                this.mongoConfig.mongoPath = `${mongoRootPath}/darwin/`;
                this.mongoConfig.dbPath = dbPath.darwin;
                this.mongoConfig.logPath = logPath.darwin;
                break;
            default:
                throw new Error(i18n.__({ code: 331, phrase: "Unsupport platform {{platform}}" }, { platform }));
        }
        logger.debug(`mongo path:${this.mongoConfig.mongoPath}`)
        this.realDbPath = path.join(process.cwd(), `/${this.mongoConfig.dbPath}`)
        this.realLogPath = path.join(process.cwd(), `/${this.mongoConfig.logPath}`)
        this.MongoHttpUrl = `http://127.0.0.1:${this.mongoConfig.port}` // mongod的内存上限为总内存的1/4，取小数点后一位
        const cacheSizeGB = (os.totalmem() / 1024 / 1024 / 1024 / 4).toFixed(1)
        const command = `${this.mongoConfig.mongoPath}mongod`
        const args = [
            `--dbpath=${this.realDbPath}`,
            `--logpath=${path.join(this.realLogPath, 'mongod.log')}`,
            `--port=${this.mongoConfig.port}`,
            `--logappend`,
            `--wiredTigerCacheSizeGB=${cacheSizeGB}`,
        ]
        if (this.externalConnection) {
            args.push(`-bind_ip`)
            args.push(`0.0.0.0`)
        }
        this.startMongoWithoutAuthCmd = { command, args }
        const argsAuth = JSON.parse(JSON.stringify(args))
        argsAuth.unshift(`--auth`)
        this.startMongoWithAuthCmd = { command, args: argsAuth }
        this.shutdownMongoCmd = {
            command: `${this.mongoConfig.mongoPath}mongo`,
            args: [
                `--port=${this.mongoConfig.port}`,
                `admin`,
                `-u`,
                `${this.mongoConfig.user.user}`,
                `-p`,
                `${this.mongoConfig.user.pwd}`,
                `--eval`,
                `db.shutdownServer()`,
            ],
        }
        // this.startMongoWithAuthCmd = `"${this.mongoConfig.mongoPath}/mongod" --auth --dbpath="${this.realDbPath}" --logpath="${
        //     this.realLogPath
        // }/mongod.log" --port=${this.mongoConfig.port} ${this.externalConnection ? '-bind_ip 0.0.0.0' : ''} --logappend`
        // this.startMongoWithoutAuthCmd = `"${this.mongoConfig.mongoPath}/mongod" --dbpath="${this.realDbPath}" --logpath="${
        //     this.realLogPath
        // }/mongod.log" --port=${this.mongoConfig.port} ${this.externalConnection ? '-bind_ip 0.0.0.0' : ''} --logappend`
        // /**此命令不可在shell中执行,在exec(或者spawn加入shell:true的参数)中运行有错误(因为eval后的命令加了双引号) */
        // this.shutdownMongoCmd = `"${this.mongoConfig.mongoPath}/mongo" --port ${this.mongoConfig.port} admin -u ${this.mongoConfig.user.user} -p ${this.mongoConfig.user.pwd} --eval "db.shutdownServer()"`
        this.getMongoVersionCmd = `"${this.mongoConfig.mongoPath}/mongo" --port ${this.mongoConfig.port} --version`

        this.accountExistCmd = `"${this.mongoConfig.mongoPath}/mongo" --port ${this.mongoConfig.port} --eval "db.getSiblingDB('admin').system.users.find()"`
        this.rightPasswordCmd = `"${this.mongoConfig.mongoPath}/mongo" --port ${this.mongoConfig.port} --eval "db.getSiblingDB('admin').auth('${this.mongoConfig.user.user}', '${this.mongoConfig.user.pwd}')"`
        this.createUserCmd = `"${this.mongoConfig.mongoPath}/mongo" --port ${this.mongoConfig.port} --eval "db.getSiblingDB('admin').createUser({user:'${this.mongoConfig.user.user}',pwd:'${this.mongoConfig.user.pwd}',roles:[{role:'root',db:'admin'}]})"`

        if (!fs.existsSync(this.mongoConfig.mongoPath)) {
            fs.mkdirSync(this.mongoConfig.mongoPath, { recursive: true })
        }
    }

    closeMongoProcess() {
        if (this._mongoProcess) {
            const { command, args } = this.shutdownMongoCmd
            const p1 = spawn(command, args, {
                cwd: process.cwd(),
                detached: true,
                // windowsVerbatimArguments: true,
                windowsHide: true,
            })
            p1.on('error', () => {
                logger.error('shutdown fail')
            })
            p1.unref()
        }
    }

    async closeMongoAndProject(signal: string) {
        if (this.isEmitClose) return
        this.isEmitClose = true
        setTimeout(() => {
            process.exit(0)
        }, this._closeRetryTimes)
        if (this._mongoProcess) {
            this._isNeedRestartMongo = false
            this._mongoProcess &&
                this._mongoProcess.on('exit', () => {
                    logger.info(`${signal} close!!!!!!!!!!`)
                    process.exit(0)
                })
            logger.info(`${signal} closing...`)
            this.closeMongoProcess()
        }
        treeKill(process.pid)
    }

    /**
     * 执行相应的命令
     *
     * @param cmd
     */
    runExec(cmd: string): Promise<string | undefined> {
        return new Promise((resolve, reject) => {
            if (this.isRunningCmd) {
                return
            }
            this.isRunningCmd = true
            exec(cmd, (err, stdout, stderr) => {
                this.isRunningCmd = false
                if (err) {
                    return reject(err)
                }
                resolve(stdout)
            })
        })
    }

    async verifyAccount() {
        const result = await this.runExec(this.accountExistCmd)
        if (!result) {
            throw new Error(i18n.__({ code: 332, phrase: 'Failed to get the result of test user is exist' }))
        }
        if (result.includes(this.mongoConfig.user.user)) {
            return true
        }
        return false
    }

    async verifyPassword() {
        const result = await this.runExec(this.rightPasswordCmd)
        if (!result) {
            throw new Error(
                i18n.__({
                    code: 333,
                    phrase: 'Failed to get the result of test user password is correct',
                })
            )
        }
        if (result.includes('Authentication failed')) {
            throw new Error(i18n.__({ code: 334, phrase: 'User and password not' }))
        }
        return true
    }

    /**
     * 创建账户
     *
     * @param cmd
     */
    async createUser(cmd: string) {
        return await this.runExec(cmd)
    }

    /**
     * 检查 mongo 服务是否正常
     *
     */
    async checkMongoServer() {
        let count = 0
        let startSuccess = false
        do {
            try {
                if (await this.checkMongoStatus()) {
                    startSuccess = true
                    break
                }
                count++
            } catch (e) {
                await sleep(this.delayTime * 1000)
                count++
            }
        } while (count < this.retryTimes)
        return startSuccess
    }

    /**
     * 初始化 mongo 数据库服务
     *
     */
    async init() {
        try {
            // 测试 mongo 是否能正常连接
            await this.checkMongoStatus()
            logger.info('非验证方式启动 mongo 成功，开始校验账户')
            // 测试指定账户是否存在
            const alreadyExist = await this.verifyAccount()
            // 账户已经存在
            if (alreadyExist) {
                logger.info('mongo 账户已经存在')
                await this.verifyPassword()
                logger.info('验证账户密码成功')
                await this.shutDownMongoServer()
                logger.info('成功停止 mongo 服务')
                this.startMongoServer(this.startMongoWithAuthCmd)
                if (await this.checkMongoServer()) {
                    await this.listeningDisconnected()
                    logger.info(i18n.__({ code: 319, phrase: 'Start mongodb server success' }))
                } else {
                    // mongo 服务启动失败，重新初始化
                    throw new Error(i18n.__({ code: 335, phrase: 'Failed to start mongo by auth' }))
                }
            } else {
                // 账户不存在，创建账户
                logger.info('指定的 mongo 账户不存在，开始创建账户')
                const createUserResult = await this.createUser(this.createUserCmd)
                if (!(createUserResult && createUserResult.includes('Successfully added user'))) {
                    throw new Error(i18n.__({ code: 336, phrase: 'Create mongo user failed' }))
                }
                // 创建账户成功
                logger.info('成功创建 mongo 账户，开始停止 mongo 服务')
                await this.shutDownMongoServer()
                logger.info('成功停止 mongo 服务')
                this.startMongoServer(this.startMongoWithAuthCmd)
                if (await this.checkMongoServer()) {
                    await this.listeningDisconnected()
                    logger.info(i18n.__({ code: 319, phrase: 'Start mongodb server success' }))
                } else {
                    // mongo 服务启动失败，重新初始化
                    throw new Error(i18n.__({ code: 335, phrase: 'Failed to start mongo by auth' }))
                }
            }
        } catch (e) {
            this.isRunningCmd = false
            logger.info(e)
            logger.info(i18n.__({ code: 320, phrase: 'Starting mongodb server' }))
            if (e === 'check mongo connection fail') {
                // 如果连接不上 mongo 服务，先无验证启动 mongo
                try {
                    this.startMongoServer(this.startMongoWithoutAuthCmd)
                } catch (e) {
                    logger.error(e)
                }
            } else {
                logger.error(e)
            }
            if (this._isNeedRestartMongo) {
                await sleep(this.delayTime * 1000)
                await this.init()
            }
        }
    }

    /**
     * 检查路径是否存在，不存在则创建
     *
     * @param filePath
     */
    checkFilePath(filePath: string) {
        if (!fs.existsSync(filePath)) {
            fs.mkdirSync(filePath, { recursive: true })
        }
    }

    /**
     * 检查 mongo 是否可达
     *
     */
    async checkMongoStatus(): Promise<boolean> {
        return new Promise((res, rej) => {
            request.get(this.MongoHttpUrl, (err, response) => {
                if ((err && err.message === 'read ECONNRESET') || response) return res(true)
                rej('check mongo connection fail')
            })
        })
        // return await this.runExec(this.MongoHttpUrl);
    }

    /**
     * 停止 mongo 服务
     *
     */
    shutDownMongoServer() {
        if (this.isShutdowning) {
            return
        }
        this.isShutdowning = true
        this._isNeedRestartMongo = false
        this.mongoConnection &&
            this.mongoConnection.off('disconnected', () => {
                logger.info(`off disconnected`)
            })
        return new Promise<any>(async (resolve, reject) => {
            if (!this._mongoProcess) {
                this.isShutdowning = false
                return resolve(null)
            }
            this._mongoProcess.on('exit', () => {
                this.isShutdowning = false
                resolve(null)
            })
            this.closeMongoProcess()
        })
    }

    private _cmdToSpawnArgs(cmd: string) {
        if (typeof cmd === 'string' && cmd.length > 0) {
            const args = cmd.split(' ')
            let command = args[0].replace(/"/g, '')
            let argArr = args.slice(1)
            argArr = argArr.filter((x) => x)
            switch (platform) {
                case 'linux':
                case 'darwin':
                    argArr.forEach((x, i) => {
                        argArr[i] = x.replace(/"/g, '')
                    })
                    break
                case 'win32': {
                    command = command.replace(/\//g, '\\')
                    break
                }
            }
            return { command, argArr }
        }
        throw new Error(i18n.__({ code: 337, phrase: 'Cmd format error' }))
    }

    /**
     * 根据指令启动 mongo 服务
     *
     * mongo 启动的时候会占用控制台，所以 exec 的回调函数不会执行
     * 因此这个 promise 是等不到结果的。
     * 代码通过 checkMongoServer 来测试 mongo 是否成功启动。
     *
     */
    startMongoServer(cmd: { command: string; args: string[] }) {
        return new Promise<string | Buffer>(async (resolve, reject) => {
            if (this._isRefuseExecStart) {
                return
            } else {
                this._isRefuseExecStart = true
            }
            this._isNeedRestartMongo = true
            const { command, args } = cmd
            this._mongoProcess = spawn(command, args, {
                // windowsVerbatimArguments: true,
                detached: true,
                windowsHide: true,
            })
            const pid = this._mongoProcess.pid
            logger.info(`start mongodb with pid: ${pid} `)
            this._mongoProcess.unref()
            this._mongoProcess.on('exit', () => {
                this._isRefuseExecStart = false
                logger.debug(`mongoProcess exit`)
                this._mongoProcess = undefined
                if (this._isNeedRestartMongo) {
                    try {
                        logger.info(`disconnected --------- restart mongo`)
                        this.startMongoServer(this.startMongoWithAuthCmd)
                        logger.info(`restart mongo success`)
                    } catch (err) {
                        logger.error(err)
                    }
                }
            })
            this._mongoProcess.on('error', (e) => {
                this._isNeedRestartMongo = false
                this._mongoProcess && this._mongoProcess.kill()
                logger.error(`start mongodb failed :${e}`)
            })
        })
    }

    /**
     * 监听 mongo 断开链接事件
     *
     */
    async listeningDisconnected() {
        try {
            logger.debug(`mongo path ${this.mongoDbUrl}`)
            if (!this.mongoConnection) {
                await mongoose.connect(this.mongoDbUrl, {
                    poolSize: 1,
                    socketTimeoutMS: this.mongoTimeout,
                    connectTimeoutMS: this.mongoTimeout,
                    useNewUrlParser: true,
                    authSource: 'admin',
                    // autoReconnect: false,
                    useUnifiedTopology: true,
                })
                this.mongoConnection = mongoose.connection
            }
            this.mongoConnection.once('disconnected', async () => {
                try {
                    if (this._isNeedRestartMongo) {
                        const result = await this.checkMongoServer()
                        logger.info(`checkMongoServer: ${result}`)
                        await this.listeningDisconnected()
                        logger.info(`reconnect mongo success`)
                    }
                } catch (err) {
                    logger.error(err)
                }
            })
        } catch (error) {
            logger.error(error)
        }
    }

    async getMongoVersion() {
        const result = await this.runExec(this.getMongoVersionCmd)
        let version: string
        if (result && result.includes('version')) {
            version = result.slice(result.indexOf('version') + 8)
            version = version.split('\n')[0]
        } else {
            throw new Error(i18n.__({ code: 338, phrase: 'Failed to get mongo version' }))
        }

        // @wzx 获取 mongo 版本号
        process.env['MONGO_VERSION'] = version
        return version
    }

    /**
     * 入口函数
     *
     */
    async bootstrap() {
        this.checkFilePath(this.realDbPath)
        this.checkFilePath(this.realLogPath)

        let result: boolean | undefined
        try {
            result = await this.checkMongoStatus()
        } catch (e) {}
        if (result) {
            // 可能是用户自己的mongo服务,在退出时不要去关闭它
            throw new Error(
                i18n.__({
                    code: 339,
                    phrase:
                        'Your system have already start mongo server, for your data security, please stop your mongo server, and specify a new database storage path, to avoid data loss',
                })
            )
        }
        await this.init()

        const version = await this.getMongoVersion()
        return version
    }
}
