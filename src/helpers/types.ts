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

    type ReturnParamsType =
        | { success: true; ip: string; result: any }
        | { success: false; ip: string; error: { code: string; uuid: string } | Error };

    type ReturnFailType = { code: string; uuid: string } | { message: string; stack?: string };
    type ApiRetData = {
        status: number;
        msg: string;
        succInfo?: any[];
        failInfo?: ReturnFailType[];
    };
}
