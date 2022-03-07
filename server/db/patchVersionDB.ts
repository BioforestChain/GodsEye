import { Injectable } from "@bfchain/util";
import { baseUtil } from "../helpers/utils";
import { Database } from "./mongo/database";
import { VERSION_USE, PACKAGE_OS } from "../common";
import { MongoClient } from "./mongo/MongoClient";
import { UpdateQuery } from "mongoose";

@Injectable()
export class PatchVersionDB extends Database<BFChainGodEyesMongoModel.PatchVersionMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modPatchVersion, "patchVersionDB");
    }

    async insertVersion(info: BFChainGodEyes.PatchVersion) {
        await this.model.insertMany([info]);
    }

    async getVersionByVersion(v: string) {
        const patchVersion = await this.model.findOne({ version: v }).lean();
        return patchVersion;
    }

    async updateVersion(filter: Partial<BFChainGodEyes.PatchVersion>, updateData: UpdateQuery<BFChainGodEyesMongoModel.PatchVersionInsertModel>) {
        return await this.model.updateMany(filter, updateData);
    }
}
