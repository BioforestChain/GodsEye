import { Injectable } from "@bfchain/util";
import { baseUtil } from "../helpers/utils";
import { Database } from "./mongo/database";
import { VERSION_USE, PACKAGE_OS, VERSION_TYPE } from "../common";
import { MongoClient } from "./mongo/MongoClient";
import { FilterQuery } from "mongoose";

@Injectable()
export class VersionDB extends Database<BFChainGodEyesMongoModel.VersionInfoMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modVersion, "VersionDB");
    }

    async getVersion(version: string, use: VERSION_USE, os: PACKAGE_OS, gensisBlockSignature: string) {
        const versionNumber = baseUtil.getVersionNumber(version);
        let params: Partial<BFChainGodEyes.Version> = {};
        if (versionNumber !== undefined) {
            params.versionNumber = versionNumber;
        }
        if (use !== undefined) {
            params.use = use;
        }
        if (os !== undefined) {
            params.os = os;
        }
        if (gensisBlockSignature !== undefined) {
            params.gensisBlockSignature = gensisBlockSignature;
        }
        return await this.getOneData(params, {}, { _id: 0 });
    }

    async getLatestVersion(use: VERSION_USE, os: PACKAGE_OS, gensisBlockSignature: string) {
        let params: Partial<BFChainGodEyes.Version> = {};
        if (use !== undefined) {
            params.use = use;
        }
        if (os !== undefined) {
            params.os = os;
        }
        if (gensisBlockSignature !== undefined) {
            params.gensisBlockSignature = gensisBlockSignature;
        }
        return await this.getOneData(params, { versionNumber: -1 }, { _id: 0 });
    }

    async getLatestVersionWithOutDeploy(use: VERSION_USE, os: PACKAGE_OS, gensisBlockSignature: string) {
        let params: FilterQuery<BFChainGodEyes.Version> = {};
        if (use !== undefined) {
            params.use = use;
        }
        if (os !== undefined) {
            params.os = os;
        }
        if (gensisBlockSignature !== undefined) {
            params.gensisBlockSignature = gensisBlockSignature;
        }
        params.versionType = { $ne: VERSION_TYPE.DEPLOY };

        return await this.getOneData(params, { versionNumber: -1 }, { _id: 0 });
    }
}
