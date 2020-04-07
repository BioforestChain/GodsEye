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
    files: Upgrade.PackageFile[];
    i18n: Upgrade.I18n;
}

/**
 * 更新方式
 */
export enum VersionUse {
    bfchain = 1, //节点程序
    upgrade = 2, //升级程序
}