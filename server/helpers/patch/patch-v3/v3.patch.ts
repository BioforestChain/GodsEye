import { performance } from "perf_hooks";
import { PatchBase } from "../patch-base";
import { Injectable } from "@bfchain/util";
import { logger } from "../../../logger";
import { API_OPTION } from "../../../common";
import { MongoClient } from "../../../db/mongo/MongoClient";
import { InterfaceAuthDB } from "../../../db/interfaceAuthDB";

@Injectable()
export class AddGetUserPermissionInterfaceAuthPatch extends PatchBase {
    patchName = "AddGetUserPermissionInterfaceAuthPatch";
    effectiveVersion = "1.1.12";
    description = "本补丁更新接口权限信息";

    constructor(private __interfaceAuthDB: InterfaceAuthDB, public mongoClient: MongoClient) {
        super();
    }
    private async __addGetUserPermissionInterfaceAuthPatch() {
        const __interface = API_OPTION.GET_USER_PERMISSION;
        const docs = await this.__interfaceAuthDB.getOneData({ interfaceName: "GET_USER_PERMISSION" });
        if (!docs) {
            this.__interfaceAuthDB.insertInterfaceAuth({
                interfaceName: "GET_USER_PERMISSION",
                auth: __interface.auth,
                path: __interface.path,
                method: __interface.method,
                canModify: __interface.canModify,
                mean: __interface.mean,
                type: __interface.type,
                updatedAt: Date.now(),
            });
        } else {
            logger.debug(`GET_USER_PERMISSION 已存在`);
        }
    }

    async installPatch() {
        logger.info(`开始补丁 ${this.patchName} 更新流程`);
        const d1 = performance.now();

        this.__addGetUserPermissionInterfaceAuthPatch();

        logger.info(`完成补丁 ${this.patchName} 更新流程 cost ${performance.now() - d1}`);
    }
}
