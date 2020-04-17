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
    totalSize: number;
    files: Upgrade.PackageFile[];
    i18n: Upgrade.I18n;
}