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
    BINDING_ACCOUNT = "post/api/system/bindingAccount",
    UNSET_SYSTEM_DELEGATE = "post/api/system/unsetSystemDelegate",
    SET_SYSTEM_KEY = "post/api/system/setSystemKey",
    SET_SYSTEM_CONFIG = "post/api/system/setSystemConfig",
    GET_SYSTEM_CONFIG = "post/api/system/getSystemConfigInfo",
    GET_SYSTEM_ADMIN = "post/api/system/getSystemAdmin",
    ADD_SYSTEM_ADMIN = "post/api/system/addSystemAdmin",
    DEL_SYSTEM_ADMIN = "put/api/system/delSystemAdmin",
}

export { STATUS_CODE, API_PATH };
