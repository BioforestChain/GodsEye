import { Injectable } from "@bfchain/util";
import { Database } from "./database";
import { myMongoDb } from "../myMongoDb";

@Injectable()
export class NodeDB extends Database<BFChainGodEyesMongoModel.NodeInfoMongoModel> {
    constructor() {
        super(myMongoDb.mainDb.modNode, "NodeDB");
    }
}
