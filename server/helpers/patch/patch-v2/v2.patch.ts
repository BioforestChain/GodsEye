import { performance } from "perf_hooks";
import { PatchBase } from "../patch-base";
import { Injectable } from "@bfchain/util";
import { logger } from "../../../logger";
import { API_OPTION } from "../../../common";
import { MongoClient } from "../../../db/mongo/MongoClient";
import { InterfaceAuthDB } from "../../../db/interfaceAuthDB";

@Injectable()
export class UpdateInterfaceAuthPatch extends PatchBase {
    patchName = "UpdateInterfaceAuthPatch";
    effectiveVersion = "1.1.11";
    description = "本补丁更新接口权限信息";

    constructor(private __interfaceAuthDB: InterfaceAuthDB, public mongoClient: MongoClient) {
        super();
    }
    private async __updateInterfaceAuthPatch() {
        for (const api in API_OPTION) {
            const interfaceName = api as keyof typeof API_OPTION;
            API_OPTION[interfaceName].auth;
            this.__interfaceAuthDB.insertInterfaceAuth({
                interfaceName,
                auth: API_OPTION[interfaceName].auth,
                path: API_OPTION[interfaceName].path,
                method: API_OPTION[interfaceName].method,
                canModify: API_OPTION[interfaceName].canModify,
                mean: API_OPTION[interfaceName].mean,
                type: API_OPTION[interfaceName].type,
                updatedAt: Date.now(),
            });
        }
    }

    async installPatch() {
        logger.info(`开始补丁 ${this.patchName} 更新流程`);
        const d1 = performance.now();

        this.__updateInterfaceAuthPatch();

        logger.info(`完成补丁 ${this.patchName} 更新流程 cost ${performance.now() - d1}`);
    }
}
