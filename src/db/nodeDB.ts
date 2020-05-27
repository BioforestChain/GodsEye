import { Injectable } from "@bfchain/util";
import { Database } from "./database";
import { mongoApi } from "./mongo/mongoApi";

@Injectable()
export class NodeDB extends Database<BFChainGodEyesMongoModel.NodeInfoMongoModel> {
    constructor() {
        super(mongoApi.mongoDb.modNode, "NodeDB");
    }
}
