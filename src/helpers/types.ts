declare namespace SystemTools {
    type SystemConfig = {
        systemDelegates: {
            ip: string;
            delegatesSecret: string[];
        }[];
        port: string;
        systemKey: string;
        timeout: number;
    };
    type UserInfo = {
        user: string;
        password: string;
        authority: string;
    };
    type UserConfig = UserInfo[];
}
