declare namespace SystemTools {
    type DelegateIpConfig = {
        [ip: string]: string[];
    };
    type UserInfo = {
        user: string;
        password: string;
        authority: string;
    };
    type BaseConfig = {
        systemKey: string;
        allowMultiDelegate: boolean;
        userInfo: UserInfo[];
    };
    type NetConfig = {
        port: number;
        timeout: number;
    };

    type ReturnFailType = { code: string; uuid: string } | string;
    type ReturnParamsType =
        | { success: true; ip: string; result: any }
        | { success: false; ip: string; error: ReturnFailType };
    type ApiRetData = {
        status: number;
        msg: string;
        succInfo?: any[];
        failInfo?: ReturnFailType[];
    };
}
