import { performance } from "perf_hooks";
import { PatchBase } from "../patch-base";
import { Injectable } from "@bfchain/util";
import { logger } from "../../../logger";
import { UserDB } from "../../../db/userDB";
import { ROLE } from "../../../common";
import { MongoClient } from "../../../db/mongo/MongoClient";

@Injectable()
export class UpdateUserRolePatch extends PatchBase {
    patchName = "UpdateUserRolePatch";
    effectiveVersion = "1.1.8";
    description = "本补丁更新用户角色";

    constructor(private __userDB: UserDB, public mongoClient: MongoClient) {
        super();
    }
    private async __updateUserRolePatch() {
        const changes = [
            { usedTo: 12 /**超管 */, changeTo: ROLE.SUPER_ADMIN },
            { usedTo: 6 /**管理员 */, changeTo: ROLE.ADMIN },
            { usedTo: 3 /**开发者 */, changeTo: ROLE.USER },
        ];
        for (const change of changes) {
            const users = await this.__userDB.findUserByRole(change.usedTo);
            for (const user of users) {
                await this.__userDB.updateUserById(user.uid, { role: change.changeTo });
                logger.debug(`${user.email} role , change ${user.role} to ${change.changeTo}`);
            }
        }
    }

    async installPatch() {
        logger.info(`开始补丁 ${this.patchName} 更新流程`);
        const d1 = performance.now();

        this.__updateUserRolePatch();

        this.mongoClient.mongoDb.modVersion.collection.indexExists(`versionNumber_-1_gensisBlockSignature_1_use_1_os_1`).then((exist) => {
            console.log(`exist: ${exist}`);
            console.log(`exist: ${exist}`);
            console.log(`exist: ${exist}`);
            if (exist) {
                this.mongoClient.mongoDb.modVersion.collection.dropIndex(`versionNumber_-1_gensisBlockSignature_1_use_1_os_1`);
            }
        });
        logger.info(`完成补丁 ${this.patchName} 更新流程 cost ${performance.now() - d1}`);
    }
}
