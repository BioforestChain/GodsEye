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
    UNSET_SYSTEM_DELEGATE_MULTI = "post/api/system/unsetSystemDelegateMutli",
    SET_SYSTEM_KEY = "post/api/system/setSystemKey",
}

export { STATUS_CODE, API_PATH };
