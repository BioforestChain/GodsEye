import { Injectable } from "@bfchain/util";
import { baseUtil } from "../helpers/utils";
import { Database } from "./database";
import { mongoApi } from "./mongo/mongoApi";

@Injectable()
export class VersionDB extends Database<BFChainGodEyesMongoModel.VersionInfoMongoModel> {
    constructor() {
        super(mongoApi.mongoDb.modVersion, "VersionDB");
    }

    async getVersion(version: string, use: number, os?: string) {
        version = baseUtil.getVersion(version);
        return await this.getData(os ? { version, use, os } : { version, use });
    }
}
