import fs from 'fs'
import * as path from 'path'

export enum HTTP_STATUS_CODE {
    OK = 200,
    BAD_REQUEST = 400,
    AUTH_ERROR = 401,
    PERMISSION_DENIED = 403,
    NOT_FOUND = 404,
    SERVER_ERR = 500,
}

export enum ROLE {
    /**超级管理员 */
    SUPER_ADMIN = 3,
    /**管理员 */
    ADMIN = 1,
    /**用户 */
    USER = 0,
}

export enum VERIFICATION_CODE_STATUS {
    /**未激活 */
    UNACTICATED = 0,
    /**已激活 */
    ACTICATED = 1,
}

export enum USER_STATUS {
    /**正常 */
    NORMAL = 0,
    /**未激活 */
    UNACTICATED = 1,
}

/**
 * 返回data的状态码
 */
export enum RESPONSE_CODE {
    /**正常 */
    NORMAL = 0,
    /**通用报错 */
    ERROR = 1,
    /**通用请求参数不合规 */
    COMMON_REQUEST_ARGS_UNQUALIFIED = 10001,
    /**用户未激活 */
    USER_STATUS_IS_UNACTICATED = 10002,
    /**用户未登录 */
    NOT_LOG_IN = 10003,
    /**权限不足 */
    PERMISSION_DENIED = 10004,
    /**登录校验不通过 */
    LOGIN_CHECK_FAIL = 10102,
    /**密码错误 */
    PASSWORD_WRONG = 10103,
    /**设置的权限错误 */
    SET_ROLE_WRONG = 10110,
    /**用户名不符合要求 */
    UNQUALIFIED_USER_NAME = 10111,
    /**邮箱不符合要求 */
    UNQUALIFIED_USER_EMAIL = 10112,
    /**密码不符合要求 */
    UNQUALIFIED_USER_PASSWORD = 10113,
    /**邮箱已存在 */
    USER_EMAIL_ALREADY_EXIST = 10114,
    /**用户名已存在 */
    USER_NAME_ALREADY_EXIST = 10115,
    /**未达到再次请求的时间 */
    TIME_NOT_REACHED_FOR_REREQUEST = 10116,
    /**验证码无效或已过期 */
    VERIFICATION_CODE_INCALID_OR_EXPIRED = 10117,
    /**链已存在 */
    CHAIN_ALREADY_EXIST = 10118,
    /**用户不存在 */
    USER_NOT_EXIST = 10119,
    /**创世块或授权文件校验失败 */
    CHAIN_CHECK_FAIL = 10120,
    /**验证码状态错误 */
    VERIFICATION_STATUS_WRONG = 10121,
    /**新旧密码相同 */
    SAME_OLD_PASSWORD_AND_NEW_PASSWORD = 10122,
    /**重置密码失败 */
    RESET_PASSWORD_FAIL = 10123
}

export enum HTTP_METHODS {
    PUT = 'PUT',
    POST = 'POST',
    DELETE = 'DELETE',
    GET = 'GET',
}

export const API_OPTION: { [key: string]: BFChainGodEyes.ApiOption } = {
    /**登录 */
    LOGIN: { method: HTTP_METHODS.POST, path: '/login', auth: 0 },
    /**注销 */
    LOGOUT: { method: HTTP_METHODS.GET, path: '/logout', auth: 0 },
    /**关机 */
    SHUTDOWN: { method: HTTP_METHODS.POST, path: '/shutdown', auth: 1 },
    /**添加用户 */
    ADD_USER: { method: HTTP_METHODS.POST, path: '/user', auth: 1 },
    /**添加链 */
    ADD_CHAIN: { method: HTTP_METHODS.POST, path: '/chain', auth: 1 },
    /**查看链列表 */
    GET_CHAIN_LIST: { method: HTTP_METHODS.GET, path: '/chain/list', auth: 0 },
    /**查看链 */
    GET_CHAIN: { method: HTTP_METHODS.GET, path: '/chain', auth: 0 },
    /**删除链 */
    DELETE_CHAIN: { method: HTTP_METHODS.DELETE, path: '/chain', auth: 1 },
    /**获取验证码 */
    GET_VERIFICATION_CODE: { method: HTTP_METHODS.GET, path: '/verificationCode', auth: 0 },
    /**验证验证码 */
    VERIFY_VERIFICATION_CODE: { method: HTTP_METHODS.PUT, path: '/verify/verificationCode', auth: 0 },
    /**重置用户密码 */
    RESET_USER_PASSWORD: { method: HTTP_METHODS.PUT, path: '/user/resetPassword', auth: 0 },
    /**删除用户 */
    DELETE_USER: { method: HTTP_METHODS.DELETE, path: '/user', auth: 1 },
    /**获取用户列表 */
    GET_USER_LIST: { method: HTTP_METHODS.GET, path: '/user/list', auth: 0 },
    /**修改用户密码 */
    CHANGE_USER_PASSWORD: { method: HTTP_METHODS.PUT, path: '/user/changePassword', auth: 0 },
    /**获取服务器基础信息 */
    GET_SERVER_BASE_INFO: { method: HTTP_METHODS.GET, path: '/serverInfo', auth: 0 },
    /**获取用户详情 */
    GET_USER: { method: HTTP_METHODS.GET, path: '/user', auth: 0 },
}

export enum CHAIN_API_PATH {
    SET_SYSTEM_DELEGATE_MULTI = 'post/api/system/setSystemDelegateMutli',
    BINDING_ACCOUNT = 'post/api/system/bindingAccount',
    SET_SYSTEM_KEY = 'post/api/system/setSystemKey',
    SET_SYSTEM_CONFIG = 'post/api/system/setSystemConfig',
    GET_SYSTEM_CONFIG = 'post/api/system/getSystemConfigInfo',
    GET_SYSTEM_ADMIN = 'post/api/system/getSystemAdmin',
    RESET_SYSTEM_ADMIN = 'post/api/system/resetSystemAdmin',
}

export const SYSTEMVERIFYTYPE = {
    /**
     * SYSTEM_OWNER: 矿机拥有者
     */
    SYSTEM_OWNER: '001',
    /**
     * SYSTEM_ADMIN: 矿机管理员
     */
    SYSTEM_ADMIN: '002',
    /**
     * SYSTEM_OTHER: 矿机其他人员
     */
    SYSTEM_OTHER: '999',
}

/**
 * 版本用途
 */
export enum VERSION_USE {
    BFCHAIN = 1, //节点程序
    UPGRADE = 2, //升级程序
}
/**
 * 版本用途
 */
export enum VERSION_TYPE {
    NORMAL = 1, //普通更新
    FORCE = 2, //强制更新
}

export const MAIN_DB_NAME = 'god_eyes'

/**
 * 区块链网络类型
 */
export enum CHAIN_NET_TYPE {
    MAIN = 'mainnet',
    TEST = 'testnet',
}

export const REGEX_OBJECT = {
    VERSION: /^v?\d(\d?){2}(\.\d(\d?){2}){2}$/i,
    HTTP_RANGE: /^bytes=([0-9]+)-/,
    PHONE_NUMBER_STRING: /^1([38][0-9]|4[5-9]|5[0-3,5-9]|66|7[0-8]|9[89])[0-9]{8}$/,
    USER_PASSWORD: /^(?=.*[a-z])(?=.*[\d])(?=.*[A-Z])[^]{6,12}$/,
    EMAIL: /^\s*\w+(?:\.{0,1}[\w-]+)*@[A-Za-z0-9]+(?:[-.][A-Za-z0-9]+)*\.[A-Za-z0-9]+\s*$/,
}

/**验证码有效时间 */
export const VERIFICATION_CODE_VALID_TIME = 5 * 60 * 1000
/**验证码获取间隔 */
export const GET_VERIFICATION_CODE_INTERCAL_TIME = 60 * 1000
/**服务器基础信息持续时间 */
export const SERVER_INFO_CACHE_DURATION_TIME = 60 * 1000
/**token有效时间 单位秒 */
export const TOKEN_EXPIRES = 60 * 60

/**
 * 页面路径
 */
export const CLIENT_PATH = {
    html: path.join(__dirname, '../client/index.html'),
    assets: path.join(__dirname, '../client'),
}

const appRootPath = process.cwd()
const netTypePath = path.join(appRootPath, `conf/netType.json`)
if (!fs.existsSync(netTypePath)) {
    throw new Error(`${netTypePath} is not exist`)
}
const netTypeConfig: BFChainGodEyes.NetTypeConfig = JSON.parse(fs.readFileSync(netTypePath).toString())
export const netType = netTypeConfig.netType

// 配置文件根路径
const confRootPath = path.join(appRootPath, 'conf')

/**
 * 配置文件路径
 */
export const CONFIG_PATH = {
    /**基础配置路径 */
    baseConfigPath: path.join(confRootPath, `${netType}-baseConfig.json`),
    /**身份与ip配置路径 */
    ip_secret_ConfigPath: path.join(confRootPath, `${netType}-ip-secret.json`),
    /**身份私钥配置路径 */
    secretsPath: path.join(confRootPath, `${netType}-secrets.json`),
    /**ip配置路径 */
    ipsPath: path.join(confRootPath, `${netType}-ips.json`),
    /**api配置路径 */
    apiPath: path.join(confRootPath, `api.json`),
    /**节点广播配置路径 */
    broadcastPath: path.join(confRootPath, `${netType}-broadcast.json`),
}

export const MONGODB_ROOT_PATH = path.join(appRootPath, 'mongoComponents')
export const LOG_ROOT_PATH = path.join(appRootPath, 'logs')
