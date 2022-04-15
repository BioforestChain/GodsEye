/**项目版本 */
export const VERSION = "1.1.13";

import * as path from "path";

export enum BCF_ERROR_CODE {
    SYSTEMKEY_INCORRECT = "002-41001",
}

/**问题节点的问题类型,你有甚么问题? */
export enum PROMBLE_TYPE {
    CPU = "cpu",
    DISK = "disk",
    MEMORY = "memory",
    BEHIND_HEIGHT = "behindHeight",
}

/**任务组状态 */
export enum TASK_GROUP_STATUS {
    RUNNING,
    STOP,
    COMPLETE,
}

export enum HTTP_STATUS_CODE {
    OK = 200,
    BAD_REQUEST = 400,
    AUTH_ERROR = 401,
    PERMISSION_DENIED = 403,
    NOT_FOUND = 404,
    SERVER_ERR = 500,
}
export enum TASK_TYPE {
    /**设置节点配置 */
    SET_NODE_CONFIG,
}

export enum TASK_STATUS {
    /**未执行 */
    NOT_EXECUTED,
    /**执行中 */
    IN_EXECUTION,
    /**结束 */
    FINISH,
}

// export enum TASK_EXEC_ON_TYPE {
//     /**区块高度 */
//     HEIGHT,
//     TIME,
// }

/**授权状态 */
export enum AUTHORIZE_STATUS {
    success = 0,
    fail = 1,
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

export enum NODE_LIST_TYPE {
    /**有身份 */
    HAVE_IDENTITY = 0,
    /**无身份 */
    HAVE_NOT_IDENTITY = 1,
}

/**
 * 返回data的状态码
 */
export enum RESPONSE_CODE {
    /**正常 */
    NORMAL = 0,
    /**通用报错 */
    ERROR = 1,
    /**矿机密码不正确 */
    NODE_PASSWORD_WRONG = 1050,
    /**通用请求参数不合规 */
    COMMON_REQUEST_ARGS_UNQUALIFIED = 10001,
    /**用户未激活 */
    USER_STATUS_IS_UNACTICATED = 10002,
    /**用户未登录 */
    NOT_LOG_IN = 10003,
    /**权限不足 */
    PERMISSION_DENIED = 10004,
    /**節點請求失敗 */
    NODE_REQUEST_FAIL = 10005,
    /**文件上传失败 */
    FILE_UPLOAD_FAIL = 10006,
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
    RESET_PASSWORD_FAIL = 10123,
    /**节点名称已存在 */
    NODE_NAME_ALREADY_EXIST = 10124,
    /**节点ip已存在 */
    NODE_HOSTNAME_ALREADY_EXIST = 10125,
    /**节点名称不符合要求 */
    UNQUALIFIED_NODE_NAME = 10126,
    /**节点HOST不符合要求 */
    UNQUALIFIED_NODE_HOST = 10127,
    /**秘钥不符合要求 */
    UNQUALIFIED_NODE_SECRET = 10128,
    /**节点密码不符合要求 */
    UNQUALIFIED_NODE_PASSWORD = 10129,
    /**链不存在 */
    CHAIN_NOT_EXIST = 10130,
    /**节点不存在 */
    NODE_NOT_EXIST = 10131,
    /**文件格式错误 */
    FILE_FORMAT_ERROR = 10132,
    /**身份不存在 */
    IDENTITY_NOT_EXIST = 10133,
    /**不合法的host */
    INVALID_HOST = 10134,
    /**添加节点失败,节点通信异常 */
    ADD_NODE_FAIL = 10135,
    /**无该链权限 */
    NO_CHAIN_PERMISSION = 10136,
    /**链不匹配 */
    CHAIN_NOT_MATCH = 10137,
    /**该链自定义配置不存在 */
    CHAIN_CUSTOM_CONFIG_NOT_EXIST = 10138,
    /**该版本已存在 */
    VERSION_ALREADY_EXIST = 10139,
    /**安装包文件不合法 */
    PACKAGE_FILE_ILLEGAL = 10140,
    /**图片格式不合法 */
    PICTURE_FILE_ILLEGAL = 10141,
    /**版本不存在 */
    VERSION_NOT_EXIST = 10142,
    /**文件不存在 */
    FILE_NOT_EXIST = 10143,
    /**压缩文件不存在 */
    ZIP_FILE_NOT_EXIST = 10144,
    /**解压过程出错 */
    UNZIP_ERROR = 10145,
    /**已在导入中 */
    ALREADY_IN_IMPORT = 10146,
    /**存在相同节点名 */
    HAVE_SAME_NODE_NAME = 10147,
    /**数据不存在或已失效 */
    DATA_NOT_EXIST_OR_LOSE_EFFICACY = 10148,
    /**节点通信异常 */
    NODE_COMMUNICATION_ERROR = 10149,
    /**邮件配置出错 */
    MAIL_CONFIGURATION_ERROR = 10150,
    /**邮件配置身份出错 */
    MAIL_CONFIGURATION_AUTH_ERROR = 10151,
    /**邮件配置连接出错 */
    MAIL_CONFIGURATION_CONN_ERROR = 10152,
    /**邮件发送失败 */
    SEND_MAIL_FAIL = 10153,
    /**连接数据库失败 */
    CONNECT_DB_FAIL = 10154,
    /**授权用密钥未设置 */
    AUTHORIZATION_KEY_NOT_SET = 10155,
    /**超级管理员不存在 */
    SUPER_ADMIN_NOT_EXIST = 10156,
    /**身份已存在 */
    IDENTITY_ALREADY_EXIST = 10157,
    // /**已有任务完成 */
    // HAVE_TASK_FINISHED = 10158,
    /**节点已存在此任务 */
    NODE_ALREADY_HAVE_THIS_TASK = 10158,
    /**任务模板不存在 */
    TASK_TEMPLE_NOT_EXIST = 10159,
    /**已有任务完成 */
    HAVE_TASK_DONE = 10160,
    /**条件为空 */
    CONDITION_IS_EMPTY = 10161,
    /**小于当前时间 */
    LESS_THAN_CURRENT_TIME = 10162,
    /**没有找到这个接口名 */
    NOT_FIND_INTERFACE = 10163,
    /**无法修改这个接口的权限 */
    CANNOT_MODIFY_INTERFACE = 10164,
    /**权限参数设置错误 */
    AUTH_PARAM_ERROR = 10165,
}

export enum HTTP_METHODS {
    PUT = "put",
    POST = "post",
    DELETE = "delete",
    GET = "get",
}

/**未登录可以访问的apiTag */
export const NO_LOGIN_CAN_CALL_APIS: BFChainGodEyes.API_TAGS[] = [
    "LOGIN",
    "LOGOUT",
    "GET_VERIFICATION_CODE",
    "RESET_USER_PASSWORD",
    "GET_SERVER_BASE_INFO",
    "VERIFY_VERIFICATION_CODE",
    "GET_VERSION_LIST",
    "GET_VERSION",
    "GET_LATEST_VERSION",
    "GET_VERSION_IMAGE",
    "GET_PACKAGE",
    "DOWNLOAD_APK",
];

/**未激活的用户可以访问的接口标签 */
export const UNACTICATED_CAN_CALL_APIS: BFChainGodEyes.API_TAGS[] = ["CHANGE_USER_PASSWORD", "AUTHORIZE"];

let inc = 1;
export enum ROLE {
    ANYONE = 0,
    /**超级管理员 1 */
    SUPER_ADMIN = 1,
    /**管理员 2 */
    ADMIN = 1 << inc++,
    /**用户(开发者) 4 */
    USER = 1 << inc++,
    /**用户(运维) 8 */
    OPERATION = 1 << inc++,

    ALLROLE = ROLE.SUPER_ADMIN | ROLE.ADMIN | ROLE.USER | ROLE.OPERATION,
    SUPER_ADMIN_AND_ADMIN = ROLE.SUPER_ADMIN | ROLE.ADMIN,
    ADMIN_AND_OPERATION = ROLE.ADMIN | ROLE.OPERATION,
    SUPER_ADMIN_AND_ADMIN_AND_OPERATION = ROLE.SUPER_ADMIN | ROLE.ADMIN | ROLE.OPERATION, // 1011
    SUPER_ADMIN_AND_OPERATION = ROLE.SUPER_ADMIN | ROLE.OPERATION,
}

/**接口列表 */
export const API_OPTION = {
    // canModify 为权限是否能变更, 类型 1为 上帝之眼功能接口 2为操作节点接口 3为数据分析接口
    /**登录 */
    LOGIN: { method: HTTP_METHODS.POST, path: "/login", auth: ROLE.ANYONE, canModify: false, mean: "登录", type: 1 },
    /**注销 */
    LOGOUT: { method: HTTP_METHODS.GET, path: "/logout", auth: ROLE.ANYONE, canModify: false, mean: "注销", type: 1 },
    /**关闭上帝之眼 */
    SHUTDOWN: { method: HTTP_METHODS.POST, path: "/shutdown", auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION, canModify: true, mean: "关闭上帝之眼", type: 1 },
    /**添加用户 */
    ADD_USER: { method: HTTP_METHODS.POST, path: "/user", auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION, canModify: true, mean: "添加用户", type: 1 },
    /**添加链 */
    ADD_CHAIN: { method: HTTP_METHODS.POST, path: "/chain", auth: ROLE.SUPER_ADMIN, canModify: true, mean: "添加链", type: 1 },
    /**查看链列表 */
    GET_CHAIN_LIST: {
        method: HTTP_METHODS.GET,
        path: "/chain/list",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "查看链列表",
        type: 0,
    },
    /**查看链 */
    GET_CHAIN: { method: HTTP_METHODS.GET, path: "/chain", auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION, canModify: true, mean: "查看链", type: 1 },
    /**删除链 */
    DELETE_CHAIN: { method: HTTP_METHODS.DELETE, path: "/chain", auth: ROLE.SUPER_ADMIN, canModify: true, mean: "删除链", type: 1 },
    /**获取链自定义配置 */
    GET_CHAIN_CUSTOM_CONFIG: {
        method: HTTP_METHODS.GET,
        path: "/chain/customConfig",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取链自定义配置",
        type: 1,
    },
    /**设置链自定义配置 */
    SET_CHAIN_CUSTOM_CONFIG: {
        method: HTTP_METHODS.PUT,
        path: "/chain/customConfig",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "设置链自定义配置",
        type: 1,
    },
    /**获取验证码 */
    GET_VERIFICATION_CODE: { method: HTTP_METHODS.GET, path: "/verificationCode", auth: ROLE.ANYONE, canModify: true, mean: "获取验证码", type: 1 },
    /**验证验证码 */
    VERIFY_VERIFICATION_CODE: { method: HTTP_METHODS.PUT, path: "/verify/verificationCode", auth: ROLE.ANYONE, canModify: true, mean: "验证验证码", type: 1 },
    /**重置用户密码 */
    RESET_USER_PASSWORD: { method: HTTP_METHODS.PUT, path: "/user/resetPassword", auth: ROLE.ANYONE, canModify: true, mean: "重置用户密码", type: 1 },
    /**删除用户 */
    DELETE_USER: { method: HTTP_METHODS.DELETE, path: "/user", auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION, canModify: true, mean: "删除用户", type: 1 },
    /**批量删除用户 */
    DELETE_USER_BATCH: {
        method: HTTP_METHODS.DELETE,
        path: "/user/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "批量删除用户",
        type: 1,
    },
    /**获取用户列表 */
    GET_USER_LIST: { method: HTTP_METHODS.GET, path: "/user/list", auth: ROLE.ANYONE, canModify: true, mean: "获取用户列表", type: 1 },
    /**修改用户密码 */
    CHANGE_USER_PASSWORD: { method: HTTP_METHODS.PUT, path: "/user/changePassword", auth: ROLE.ANYONE, canModify: true, mean: "修改用户密码", type: 1 },
    /**当前账户的接口权限 */
    GET_USER_PERMISSION: { method: HTTP_METHODS.GET, path: "/user/permission", auth: ROLE.ANYONE, canModify: true, mean: "查看当前用户权限", type: 1 },
    /**查看接口权限列表 */
    LIST_INTERFACE: { method: HTTP_METHODS.GET, path: "/interface/list", auth: ROLE.SUPER_ADMIN, canModify: false, mean: "查看接口权限列表", type: 1 },
    /**设置某接口某种权限 */
    SET_INTERFACE_AUTH: { method: HTTP_METHODS.POST, path: "/interface/set", auth: ROLE.SUPER_ADMIN, canModify: false, mean: "设置某接口某种权限", type: 1 },
    /**获取服务器基础信息 */
    GET_SERVER_BASE_INFO: { method: HTTP_METHODS.GET, path: "/serverInfo", auth: ROLE.ANYONE, canModify: false, mean: "获取服务器基础信息", type: 1 },
    /**获取用户详情 */
    GET_USER: { method: HTTP_METHODS.GET, path: "/user", auth: ROLE.ANYONE, canModify: true, mean: "获取用户详情", type: 1 },
    /**新增节点 */
    ADD_NODE: { method: HTTP_METHODS.POST, path: "/node", auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION, canModify: true, mean: "新增节点", type: 1 },
    /**批量新增节点 */
    ADD_NODE_BATCH: {
        method: HTTP_METHODS.POST,
        path: "/node/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "批量新增节点",
        type: 1,
    },
    /**获取节点列表 */
    GET_NODE_LIST: {
        method: HTTP_METHODS.GET,
        path: "/node/list",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取节点列表",
        type: 1,
    },
    /**批量刪除节点 */
    DEL_NODE_BATCH: {
        method: HTTP_METHODS.DELETE,
        path: "/node/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "批量刪除节点",
        type: 1,
    },
    /**获取身份列表 */
    GET_IDENTITY_LIST: {
        method: HTTP_METHODS.POST,
        path: "/node/identity/getList",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取身份列表",
        type: 1,
    },
    /**批量添加身份 */
    ADD_IDENTITY_BATCH: {
        method: HTTP_METHODS.POST,
        path: "/node/identity/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "批量添加身份",
        type: 1,
    },
    /**批量绑定身份 */
    BIND_IDENTITY_BATCH: {
        method: HTTP_METHODS.PUT,
        path: "/node/identity/binding/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "批量绑定身份",
        type: 1,
    },
    /**获取身份密钥 */
    GET_IDENTITY_KEY_BATCH: {
        method: HTTP_METHODS.POST,
        path: "/node/identity/getSecret/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取身份密钥",
        type: 1,
    },
    /**设置身份密钥 */
    SET_IDENTITY_KEY_BATCH: {
        method: HTTP_METHODS.PUT,
        path: "/node/identity/setSecret/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "设置身份密钥",
        type: 1,
    },
    /**批量删除身份 */
    DELETE_IDENTITY_BATCH: {
        method: HTTP_METHODS.DELETE,
        path: "/node/identity/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "批量删除身份",
        type: 1,
    },
    /**关闭节点 */
    CLOSE_NODE_BATCH: {
        method: HTTP_METHODS.PUT,
        path: "/node/close/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "关闭节点",
        type: 1,
    },
    /**重启节点 */
    RESTART_NODE_BATCH: {
        method: HTTP_METHODS.POST,
        path: "/node/restart/batch",
        auth: ROLE.SUPER_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "重启节点",
        type: 1,
    },
    /**升级更新服务 */
    UPDATE_UPGRADE: {
        method: HTTP_METHODS.POST,
        path: "/node/upgrade/update",
        auth: ROLE.SUPER_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "升级更新服务",
        type: 1,
    },
    /**获取更新服务的版本号 */
    GET_UPGRADE_VERSION: {
        method: HTTP_METHODS.POST,
        path: "/node/upgrade/version",
        auth: ROLE.SUPER_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取更新服务的版本号",
        type: 1,
    },
    /**发起代理节点操作 */
    PROXY_NODE: {
        method: HTTP_METHODS.POST,
        path: "/node/proxy",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "发起代理节点操作",
        type: 1,
    },
    /**批量修改节点密码 */
    CHANGE_NODE_PASSWORD_BATCH: {
        method: HTTP_METHODS.PUT,
        path: "/node/changePassword/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "批量修改节点密码",
        type: 1,
    },
    /**绑定链 */
    BIND_CHAIN: {
        method: HTTP_METHODS.PUT,
        path: "/user/bindChain/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "绑定链",
        type: 0,
    },
    /**上传安装包 */
    UPLOAD_PACKAGE: {
        method: HTTP_METHODS.POST,
        path: "/package",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "上传安装包",
        type: 0,
    },
    /**删除版本 */
    DELETE_VERSION: {
        method: HTTP_METHODS.DELETE,
        path: "/version",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "删除版本",
        type: 0,
    },
    /**获取版本列表 */
    GET_VERSION_LIST: { method: HTTP_METHODS.GET, path: "/version/list", auth: ROLE.ANYONE, canModify: true, mean: "获取版本列表", type: 0 },
    /**获取版本信息 */
    GET_VERSION: { method: HTTP_METHODS.GET, path: "/version", auth: ROLE.ANYONE, canModify: true, mean: "获取版本信息", type: 0 },
    /**获取最新版本 */
    GET_LATEST_VERSION: { method: HTTP_METHODS.GET, path: "/version/latest", auth: ROLE.ANYONE, canModify: true, mean: "获取最新版本", type: 0 },
    /**下载安装包 */
    GET_PACKAGE: { method: HTTP_METHODS.GET, path: "/package", auth: ROLE.ANYONE, canModify: true, mean: "下载安装包", type: 0 },
    /**获取版本图片 */
    GET_VERSION_IMAGE: { method: HTTP_METHODS.GET, path: "/version/image", auth: ROLE.ANYONE, canModify: true, mean: "获取版本图片", type: 0 },
    /**获取最新分析数据 */
    GET_LATEST_CHAIN_DATA_INFO: {
        method: HTTP_METHODS.GET,
        path: "/chain/data",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取最新分析数据",
        type: 3,
    },
    /**导入分析数据 */
    IMPORT_CHAIN_DATA: {
        method: HTTP_METHODS.PUT,
        path: "/chain/data",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "导入分析数据",
        type: 3,
    },
    /**数据分析:最终权益 */
    ANALYZE_ASSETS: {
        method: HTTP_METHODS.GET,
        path: "/chain/data/analyze/assets",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "数据分析:最终权益",
        type: 3,
    },
    /**数据分析:奖励明细 */
    ANALYZE_AWARD_DETAIL: {
        method: HTTP_METHODS.GET,
        path: "/chain/data/analyze/awardDetail",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "数据分析:奖励明细",
        type: 3,
    },
    /**数据分析:掉块信息 */
    ANALYZE_DROP_BLOCK: {
        method: HTTP_METHODS.GET,
        path: "/chain/data/analyze/dropBlock",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "数据分析:掉块信息",
        type: 3,
    },
    /**数据分析:查询事件 */
    ANALYZE_QUERY_TRANSACTION: {
        method: HTTP_METHODS.GET,
        path: "/chain/data/analyze/queryTransaction",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "数据分析:奖励明细",
        type: 3,
    },
    /**数据分析:奖励情况 */
    ANALYZE_AWARD: {
        method: HTTP_METHODS.GET,
        path: "/chain/data/analyze/award",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "数据分析:奖励情况",
        type: 3,
    },
    /**数据分析:获取高度 */
    ANALYZE_GET_CHAIN_HEIGHT: {
        method: HTTP_METHODS.GET,
        path: "/chain/data/analyze/chainHeight",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "数据分析:获取高度",
        type: 3,
    },
    /**数据分析:完整事件 */
    ANALYZE_SOURCE_TRANSACTION: {
        method: HTTP_METHODS.GET,
        path: "/chain/data/analyze/sourceTransaction",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "数据分析:完整事件",
        type: 3,
    },
    /**获取当前数据导入状态 */
    GET_IMPORT_CHAIN_DATA_STATUS: {
        method: HTTP_METHODS.GET,
        path: "/chain/data/status",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取当前数据导入状态",
        type: 3,
    },
    /**导出数据分析结果 */
    EXPORT_ANALYZE_DATA_RESULT: {
        method: HTTP_METHODS.GET,
        path: "/chain/data/analyze/export",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "数据分析:奖励明细",
        type: 3,
    },
    /**设置邮件发送配置 */
    SET_MAIL_SEND_CONFIG: { method: HTTP_METHODS.PUT, path: "/mail/config", auth: ROLE.SUPER_ADMIN, canModify: true, mean: "设置邮件发送配置", type: 1 },
    /**获取邮件发送配置 */
    GET_MAIL_SEND_CONFIG: { method: HTTP_METHODS.GET, path: "/mail/config", auth: ROLE.SUPER_ADMIN, canModify: true, mean: "获取邮件发送配置", type: 1 },
    /**设置节点名 */
    SET_NODE_PROPS: {
        method: HTTP_METHODS.PUT,
        path: "/node/props",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "设置节点名",
        type: 1,
    },
    /**下载前端apk */
    DOWNLOAD_APK: { method: HTTP_METHODS.GET, path: "/apk/download", auth: ROLE.ANYONE, canModify: true, mean: "下载前端apk", type: 1 },
    /**批量配置节点 */
    SET_NODE_CONFIG_BATCH: {
        method: HTTP_METHODS.PUT,
        path: "/node/config",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "批量配置节点",
        type: 1,
    },
    /**获取登录密码加密后的密钥 */
    GET_IDENTITY_ENCRYPTED_SECRET_BATCH: {
        method: HTTP_METHODS.GET,
        path: "/node/identity/getEncryptedSecrets/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取登录密码加密后的密钥",
        type: 1,
    },
    /**设置登录密码加密后的密钥 */
    SET_IDENTITY_ENCRYPTED_SECRET_BATCH: {
        method: HTTP_METHODS.PUT,
        path: "/node/identity/setEncryptedSecrets/batch",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "设置登录密码加密后的密钥",
        type: 1,
    },
    /**关联节点和身份 */
    ASSOCIATE_IDENTITY_AND_NODE: {
        method: HTTP_METHODS.PUT,
        path: "/node/identity/associate",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "关联节点和身份",
        type: 1,
    },
    /**解除身份关联 */
    DISSOCIATED_IDENTITY_AND_NODE: {
        method: HTTP_METHODS.PUT,
        path: "/node/identity/dissociated",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "解除身份关联",
        type: 1,
    },
    /**设置授权用密钥 */
    SET_AUTHORIZATION_KEY: { method: HTTP_METHODS.PUT, path: "/authorize/key", auth: ROLE.SUPER_ADMIN, canModify: true, mean: "设置授权用密钥", type: 1 },
    /**获取授权用密钥是否设置 */
    GET_AUTHORIZATION_KEY: { method: HTTP_METHODS.GET, path: "/authorize/key", auth: ROLE.ANYONE, canModify: true, mean: "获取授权用密钥是否设置", type: 1 },
    /**给序列码授权 */
    AUTHORIZE: { method: HTTP_METHODS.POST, path: "/authorize", auth: ROLE.USER, canModify: true, mean: "给序列码授权", type: 1 },
    /**获取授权记录 */
    GET_AUTHORIZE_RECORD: {
        method: HTTP_METHODS.GET,
        path: "/authorize/record",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取授权记录",
        type: 1,
    },
    /**添加计划任务 */
    ADD_SCHEDULED_TASK: {
        method: HTTP_METHODS.POST,
        path: "/task",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "添加计划任务",
        type: 1,
    },
    /**编辑计划任务 */
    EDIT_SCHEDULED_TASK: {
        method: HTTP_METHODS.PUT,
        path: "/task",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "编辑计划任务",
        type: 1,
    },
    /**终止或删除计划任务 */
    STOP_SCHEDULED_TASK: {
        method: HTTP_METHODS.DELETE,
        path: "/task",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "终止或删除计划任务",
        type: 1,
    },
    /**获取计划任务列表 */
    GET_SCHEDULED_TASK_LIST: {
        method: HTTP_METHODS.GET,
        path: "/task/list",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取计划任务列表",
        type: 1,
    },
    /**获取计划任务记录 */
    GET_SCHEDULED_TASK_RECORD: {
        method: HTTP_METHODS.GET,
        path: "/task/record",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取计划任务记录",
        type: 1,
    },
    /**获取任务模板 */
    GET_SCHEDULED_TASK_TEMPLE: {
        method: HTTP_METHODS.GET,
        path: "/task/temple",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取任务模板",
        type: 1,
    },
    /**获取问题节点信息(数量) */
    GET_PROBLEMTIC_NODE_INFO: {
        method: HTTP_METHODS.GET,
        path: "/problemticNode/info",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取问题节点信息(数量)",
        type: 1,
    },
    /**设置提醒配置 */
    SET_NOTICE_CONFIG: {
        method: HTTP_METHODS.PUT,
        path: "/notice/config",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "设置提醒配置",
        type: 1,
    },
    /**获取提醒配置 */
    GET_NOTICE_CONFIG: {
        method: HTTP_METHODS.GET,
        path: "/notice/config",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取提醒配置",
        type: 1,
    },
    /**获取节点详情 */
    GET_NODE_INFO: { method: HTTP_METHODS.GET, path: "/node", auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION, canModify: true, mean: "获取节点详情", type: 1 },
    /**获取非节点总收益情况列表 */
    GET_PROFITS_LIST: {
        method: HTTP_METHODS.GET,
        path: "/profits/list",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取非节点总收益情况列表",
        type: 1,
    },
    /**获取节点收益情况列表 */
    GET_NODE_PROFITS_LIST: {
        method: HTTP_METHODS.GET,
        path: "/profits/node",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取节点收益情况列表",
        type: 1,
    },
    /**获取总收益 */
    GET_TOTAL_PROFITS: {
        method: HTTP_METHODS.GET,
        path: "/profits/total",
        auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION,
        canModify: true,
        mean: "获取总收益",
        type: 1,
    },
};
// /**获取问题节点详情 */
// GET_PROBLEMTIC_NODE_DETAILS: { method: HTTP_METHODS.GET, path: '/problemticNode/details', auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION },
// /**设置节点hostname */
// SET_NODE_HOSTNAME: { method: HTTP_METHODS.PUT, path: '/node/hostname', auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION },
// /**解绑链 */
// UNBIND_CHAIN: { method: HTTP_METHODS.PUT, path: '/user/unbindChain/batch', auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION },
/**添加身份 */
// ADD_IDENTITY: { method: HTTP_METHODS.POST, path: '/node/identity', auth: ROLE.SUPER_ADMIN_AND_ADMIN_AND_OPERATION },

export enum CHAIN_API_PATH {
    /**批量绑定受托人 */
    SET_SYSTEM_DELEGATE_MULTI = "post/api/system/setSystemDelegateMutli",
    BINDING_ACCOUNT = "post/api/system/bindingAccount",
    SET_SYSTEM_KEY = "post/api/system/setSystemKey",
    VERIFY_SYSTEM_KEY = "post/api/system/verifySystemKey",
    GET_SYSTEM_NODE_INFO = "post/api/system/getSystemNodeInfo",
    SET_SYSTEM_CONFIG = "post/api/system/setSystemConfig",
    GET_SYSTEM_CONFIG = "post/api/system/getSystemConfigInfoDetail",
    SAFETY_CLOSE = "post/api/system/safetyClose",
    GET_LAST_BLOCK = "get/api/basic/getLastBlock",
    GET_SYSTEM_STATUS = "post/api/system/systemStatus",
    GET_FORGING_REWARDS_BY_TIMESTAMP = "post/api/basic/getForgingRewardsByTimestamp",
    UPGRADE_RESTART_NODE = "post/restart",
    UPGRADE_VERSION = "post/upgradeVersion",
    UPGRADE_UPDATE = "post/upgradeSelf",
    // GET_SYSTEM_ADMIN = 'post/api/system/getSystemAdmin',
    // RESET_SYSTEM_ADMIN = 'post/api/system/resetSystemAdmin',
    // VERIFY_SYSTEM_KEY = 'post/api/system/verifySystemKey',
    // GET_SYSTEM_DELEGATES = 'post/api/system/getSystemDelegate',
    // GET_MACHINE_STATUS = 'get/api/system/getMachineStatus',
    // GET_SYSTEM_DELEGATE_MUTLI = 'post/api/system/getSystemDelegateMutli',
}

export const SYSTEMVERIFYTYPE = {
    /**
     * SYSTEM_OWNER: 矿机拥有者
     */
    SYSTEM_OWNER: "001",
    /**
     * SYSTEM_ADMIN: 矿机管理员
     */
    SYSTEM_ADMIN: "002",
    /**
     * SYSTEM_OTHER: 矿机其他人员
     */
    SYSTEM_OTHER: "999",
};

export enum ADD_NODE_STATUS {
    ADD_NODE_SUCCESS = 0,
    /**添加节点失败 */
    ADD_NODE_FAIL = 1,
}

/**
 * 数据导入状态
 */
export enum IMPORT_STATUS {
    NO_IMPORTED_AND_CAN_NOT = 1,
    NO_IMPORTED_AND_CAN = 2,
    IN_THE_IMPORT = 3,
    IMPORTED_AND_CAN_UPDATE = 4,
    IMPORTED_AND_NO_UPDATE = 5,
}

/**
 * 版本用途
 */
export enum VERSION_USE {
    BFCHAIN = 1, //节点程序
    UPGRADE = 2, //升级程序
    GODEYES = 3, //上帝之眼
}
/**
 * 版本用途
 */
export enum VERSION_TYPE {
    /**正式版 */
    STABLE = 1,
    /**尝鲜版 */
    BETA = 2,
    /**部署版 */
    DEPLOY = 3,
}
/**
 * 安装包所属平台
 */
export enum PACKAGE_OS {
    WIN32 = "win32",
    LINUX = "linux",
    IOS = "ios",
    ANDROID = "android",
}
/**
 * 安装包所属平台
 */
export enum PACKAGE_TYPE {
    PC = 1,
    MOBILE = 2,
}

export const MAIN_DB_NAME = "god_eyes";

/**
 * 链数据分析函数名
 */
export enum ANALYZE_CHAIN_DATA_FUNCTION_NAME {
    ANALYZE_ASSETS = "analyzeAssets",
    ANALYZE_AWARD_DETAIL = "analyzeAwardDetail",
    ANALYZE_DROP_BLOCK = "analyzeDropBlock",
    ANALYZE_QUERY_TRANSACTION = "analyzeQueryTransaction",
    ANALYZE_AWARD = "analyzeAward",
}

export const REGEX_OBJECT = {
    VERSION: /^v?\d(\d?){3}(\.\d(\d?){3}){2}$/i,
    HTTP_RANGE: /^bytes=([0-9]+)-/,
    PHONE_NUMBER_STRING: /^1([38][0-9]|4[5-9]|5[0-3,5-9]|66|7[0-8]|9[89])[0-9]{8}$/,
    USER_PASSWORD: /^(?=.*[a-z])(?=.*[\d])(?=.*[A-Z])[^]{6,12}$/,
    // EMAIL: /^\s*\w+(?:\.{0,1}[\w-]+)*@[A-Za-z0-9]+(?:[-.][A-Za-z0-9]+)*\.[A-Za-z0-9]+\s*$/,
    EMAIL: /^(?=.{1,254}$)(?=.{1,64}@)[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/,
    HOST: /^.+:\d+$/,
    GET_FILENAME_SUFFIX: /.*\.(.*)$/,
};

export const LARK_CONFIG = {
    /**获取飞书机器人的access_token */
    ACCESSTOKEN_URL: "https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal/",
    /**通过机器人发送信息 */
    SENDMSG_URL: "https://open.feishu.cn/open-apis/message/v4/send/",
    /**获取群id */
    GETGROUPLIST_URL: "https://open.feishu.cn/open-apis/chat/v4/list",
    /**上线敢死队的id */
    MAIN_GROUPID: "oc_ab703a5f429381a37b2df50ff757c5d0",
    /**上帝之眼群id */
    TEST_GROUPID: "oc_cc5081aba52b1d2923615ab9f1fc27e0",
    /**机器人的appid */
    APPSECRET: {
        app_id: "cli_9e0a23b479a8d00e",
        app_secret: "EKi2p6wyXkLtOURrcuGTagOrezF4es7N",
    },
};

/**链数据分析结果有效时间 */
export const CHAIN_DATA_ANALYSIS_DATA_VALID_TIME = 2 * 60 * 60 * 1000;
/**验证码有效时间 */
export const VERIFICATION_CODE_VALID_TIME = 5 * 60 * 1000;
/**验证码获取间隔 */
export const GET_VERIFICATION_CODE_INTERCAL_TIME = 60 * 1000;
/**服务器基础信息缓存持续时间 */
export const SERVER_INFO_CACHE_DURATION_TIME = 60 * 1000;
/**token有效时间 单位秒 */
export const TOKEN_EXPIRES = 60 * 60;

const appRootPath = process.cwd();

// 配置文件根路径
const confRootPath = path.join(appRootPath, "conf");

/**分析数据存放目录 */
export const CHAIN_DATA_PATH = path.join(appRootPath, "chainData");

/**前端apk存放目录 */
export const APK_PATH = path.join(appRootPath, "apk");

/**
 * 配置文件路径
 */
export const CONFIG_PATH = {
    /**基础配置路径 */
    baseConfigPath: path.join(confRootPath, `baseConfig.json`),
};

export const MONGODB_ROOT_PATH = path.join(appRootPath, "mongoComponents");
export const LOG_ROOT_PATH = path.join(appRootPath, "logs");
