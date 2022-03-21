import { Injectable } from "@bfchain/util";
import { baseUtil } from "../helpers/utils";
import { Database } from "./mongo/database";
import { VERSION_USE, PACKAGE_OS } from "../common";
import { MongoClient } from "./mongo/MongoClient";
import { UpdateQuery } from "mongoose";

@Injectable()
export class InterfaceAuthDB extends Database<BFChainGodEyesMongoModel.InterfaceAuthMongoModel> {
    constructor(private _mongoClient: MongoClient) {
        super(_mongoClient.mongoDb.modInterfaceAuth, "interfaceAuthDB");
    }

    async insertInterfaceAuth(info: BFChainGodEyes.InterfaceAuth) {
        await this.model.insertMany([info]);
    }

    async listInterface() {
        const InterfaceAuth = await this.model.find({}).lean();
        return InterfaceAuth;
    }

    async getInterfaceAuthByName(interfaceName: string) {
        const InterfaceAuth = await this.model.findOne({ interfaceName }).lean();
        return InterfaceAuth;
    }
    async updateInterfaceAuth(filter: Partial<BFChainGodEyes.InterfaceAuth>, updateData: UpdateQuery<BFChainGodEyesMongoModel.InterfaceAuthInsertModel>) {
        return await this.model.updateMany(filter, updateData);
    }
}
