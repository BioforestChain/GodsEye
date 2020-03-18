declare namespace SystemTools {
  type SystemConfig = {
    systemDelegates: {
      ip: string;
      delegatesSecret: string[];
    }[];
    port: string;
    systemKey: string;
    systemKeyNew: string;
    timeout: number;
  };
}
