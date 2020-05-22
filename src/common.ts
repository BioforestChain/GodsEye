export enum STATUS_CODE {
    OK = 200,
    BAD_REQUEST = 400,
    AUTH_ERROR = 401,
    PERMISSION_DINIED = 403,
    NOT_FOUND = 404,
    SERVER_ERR = 500,
}

export enum API_PATH {
    SET_SYSTEM_DELEGATE_MULTI = "post/api/system/setSystemDelegateMutli",
    BINDING_ACCOUNT = "post/api/system/bindingAccount",
    UNSET_SYSTEM_DELEGATE = "post/api/system/unsetSystemDelegate",
    SET_SYSTEM_KEY = "post/api/system/setSystemKey",
    SET_SYSTEM_CONFIG = "post/api/system/setSystemConfig",
    GET_SYSTEM_CONFIG = "post/api/system/getSystemConfigInfo",
    GET_SYSTEM_ADMIN = "post/api/system/getSystemAdmin",
    ADD_SYSTEM_ADMIN = "post/api/system/addSystemAdmin",
    DEL_SYSTEM_ADMIN = "put/api/system/delSystemAdmin",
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
