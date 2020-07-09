import fs from 'fs'
import * as path from 'path'

export enum STATUS_CODE {
  OK = 200,
  BAD_REQUEST = 400,
  AUTH_ERROR = 401,
  PERMISSION_DINIED = 403,
  NOT_FOUND = 404,
  SERVER_ERR = 500,
}

export enum API_PATH {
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

/**
 * 用户身份
 */
export enum AUTHORITY {
  ADMIN = 'admin',
  USER = 'user',
}

export const MAIN_DB_NAME = 'god_eyes'

/**
 * bcf网络类型
 */
export enum BCF_NET_TYPE {
  MAIN = 'mainnet',
  TEST = 'testnet',
}

export const REGEX_OBJECT = {
  version: /^v?\d(\d?){2}(\.\d(\d?){2}){2}$/i,
  httpRange: /^bytes=([0-9]+)-/,
}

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
