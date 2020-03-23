declare namespace SystemTools {
  type SystemConfig = {
    systemDelegates: {
      ip: string;
      delegatesSecret: string[];
    }[];
    systemKey: string;
  };
  type UserInfo = {
    user: string;
    password: string;
    authority: string;
  };
  type BaseConfig = {
    port: number;
    timeout: number;
    userInfo: UserInfo[];
  };
}
