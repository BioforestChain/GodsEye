enum STATUS_CODE {
    OK = 200,
    BAD_REQUEST = 400,
    AUTH_ERROR = 401,
    PERMISSION_DINIED = 403,
    NOT_FOUND = 404,
    SERVER_ERR = 500,
}

enum API_PATH {
    SET_SYSTEM_DELEGATE_MULTI = "post/api/system/setSystemDelegateMutli",
    SET_SYSTEM_DELEGATE = "post/api/system/setSystemDelegate",
    UNSET_SYSTEM_DELEGATE_MULTI = "post/api/system/unsetSystemDelegateMutli",
    UNSET_SYSTEM_DELEGATE = "post/api/system/unsetSystemDelegate",
    SET_SYSTEM_KEY = "post/api/system/setSystemKey",
    SET_SYSTEM_CONFIG = "post/api/system/setSystemConfig",
    GET_SYSTEM_CONFIG = "post/api/system/getSystemConfigInfo",
}

export { STATUS_CODE, API_PATH };
