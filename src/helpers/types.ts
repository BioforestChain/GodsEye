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
        port: number;
        timeout: number;
        systemKey: string;
        allowMultiDelegate: boolean;
        userInfo: UserInfo[];
    };

    type ReturnParamsType =
        | { success: true; result: any }
        | { success: false; error?: { code: string; uuid: string } };
}
