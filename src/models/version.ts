/**
 * 版本信息
 */
export interface Version {
    id: string;
    version: string;
    versionNumber: number;
    use: number;
    type: number;
    height: String;
    totalSize: string;
    incSize: string;
    downloaded: boolean;
    install: number;
    upgradeMode: number;
    upgrading: boolean;
    files: PackageFile[];
    i18n: I18n;
}

export type I18n = {
    content: {
        "zh-Hans": string;
        eng: string;
    };
    description: {
        "zh-Hans": string;
        eng: string;
    };
};

export type PackageFile = {
    name: string;
    hash: string;
    size: string;
    inc: boolean;
};


/**
 * 更新方式
 */
export enum VersionUse {
    bfchain = 1, //节点程序
    upgrade = 2, //升级程序
}