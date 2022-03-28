import { Injectable, Inject } from "@bfchain/util";
import { baseUtil } from "./utils/baseUtil";
import { UpdateUserRolePatch, UpdateInterfaceAuthPatch, AddGetUserPermissionInterfaceAuthPatch } from "./patch";
import { logger } from "../logger";
import { PatchVersionDB } from "../db/patchVersionDB";
import { VERSION } from "../common";

const version = VERSION;
type Method = Exclude<keyof PatchHelper, "upgrade" | "versionsArray" | "v1patch" | "v2patch" | "v3patch">;
type VersionArray = {
    versionInfo: BFChainGodEyes.PatchVersion;
    method: Method;
};
/**版本状态  */
enum VersionStatus {
    /**尚未更新 */
    NEW,
    /**更新中 */
    UPGRADING,
    /**更新完成 */
    FINISH,
}
/**版本类型 */
enum VersionType {
    /**数据更新 */
    DATAUPGRADE,
}
/**更新类型  */
enum upgradeType {
    /**更新失败允许使用 */
    ALLOWRUN,
    /**影响失败不允许运行 */
    FORBIDRUN,
}
@Injectable()
export class PatchHelper {
    versionsArray: VersionArray[] = [];
    @Inject(UpdateUserRolePatch, { dynamics: true })
    v1patch!: UpdateUserRolePatch;
    @Inject(UpdateInterfaceAuthPatch, { dynamics: true })
    v2patch!: UpdateInterfaceAuthPatch;
    @Inject(AddGetUserPermissionInterfaceAuthPatch, { dynamics: true })
    v3patch!: AddGetUserPermissionInterfaceAuthPatch;
    constructor(private __patchVersionDB: PatchVersionDB) {
        // 将版本往下累加
        this.versionsArray.push({
            versionInfo: {
                version: "1.1.8",
                info: "本补丁更新用户角色",
                status: VersionStatus.NEW,
                type: VersionType.DATAUPGRADE,
                upgradeType: upgradeType.FORBIDRUN,
            },
            method: "updateUserRolePatch",
        });
        this.versionsArray.push({
            versionInfo: {
                version: "1.1.11",
                info: "本补丁更新接口权限信息",
                status: VersionStatus.NEW,
                type: VersionType.DATAUPGRADE,
                upgradeType: upgradeType.FORBIDRUN,
            },
            method: "updateInterfaceAuthPatch",
        });
        this.versionsArray.push({
            versionInfo: {
                version: "1.1.12",
                info: "本补丁新增获取权限接口",
                status: VersionStatus.NEW,
                type: VersionType.DATAUPGRADE,
                upgradeType: upgradeType.FORBIDRUN,
            },
            method: "addGetUserPermissionInterfaceAuthPatch",
        });
    }

    async upgrade() {
        logger.info(`---------------- godeyes version:${version} ----------------`);
        for (const { versionInfo, method } of this.versionsArray) {
            if (baseUtil.compareVersion(version, versionInfo.version) >= 0) {
                logger.info(`当前版本号为 ${version}, 更新版本为 ${versionInfo.version}, 需要更新`);
                if (!this[method]) {
                    const msg = `没有找到更新函数 ${method}`;
                    logger.debug(msg);
                    if (versionInfo.upgradeType === upgradeType.FORBIDRUN) {
                        throw msg;
                    } else {
                        continue;
                    }
                }
                const _version = await this.__patchVersionDB.getVersionByVersion(versionInfo.version);
                if (!_version) {
                    /**如果没找到，说明还没更新，那么就更新 */
                    await this.__patchVersionDB.insertVersion(versionInfo);
                    await this._upgrade(versionInfo, method);
                } else {
                    /**如果有这个版本，看一下更新的状态，如果没有完成更新，则继续更新。如果已经完成，则继续流程 */
                    if (_version.status === VersionStatus.FINISH) {
                        logger.debug(`${_version.version} 已更新完成`);
                    } else {
                        logger.debug(_version);
                        await this._upgrade(versionInfo, method);
                    }
                }
            } else {
                logger.debug(`当前版本号为 ${version}, 更新版本为 ${versionInfo.version}, 不需要更新`);
            }
        }
    }

    private async _upgrade(versionInfo: BFChainGodEyesMongoModel.PatchVersionInsertModel, method: Method) {
        await this.__patchVersionDB.updateVersion({ version: versionInfo.version }, { $set: { status: VersionStatus.UPGRADING } });
        const result: boolean = await this[method](versionInfo);
        if (result) {
            await this.__patchVersionDB.updateVersion({ version: versionInfo.version }, { $set: { status: VersionStatus.FINISH } });
        }
    }

    async updateUserRolePatch(versionInfo: BFChainGodEyesMongoModel.PatchVersionInsertModel) {
        try {
            await this.v1patch.installPatch();
            return true;
        } catch (err) {
            logger.debug(`更新失败`);
            logger.debug(err);
            if (versionInfo.upgradeType === upgradeType.FORBIDRUN) {
                throw err;
            }
            return false;
        }
    }

    async updateInterfaceAuthPatch(versionInfo: BFChainGodEyesMongoModel.PatchVersionInsertModel) {
        try {
            await this.v2patch.installPatch();
            return true;
        } catch (err) {
            logger.debug(`更新失败`);
            logger.debug(err);
            if (versionInfo.upgradeType === upgradeType.FORBIDRUN) {
                throw err;
            }
            return false;
        }
    }

    async addGetUserPermissionInterfaceAuthPatch(versionInfo: BFChainGodEyesMongoModel.PatchVersionInsertModel) {
        try {
            await this.v3patch.installPatch();
            return true;
        } catch (err) {
            logger.debug(`更新失败`);
            logger.debug(err);
            if (versionInfo.upgradeType === upgradeType.FORBIDRUN) {
                throw err;
            }
            return false;
        }
    }
}
