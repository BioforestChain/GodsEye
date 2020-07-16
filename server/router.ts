// @ts-ignore
import KoaRouter from "koa-router";
import { Injectable } from "@bfchain/util";
import { CheckArgs } from "./middleware/checkArgs/checkArgs";
import { BaseOp } from "./routes/baseOp";
import { LocalOp } from "./routes/localOp";
import { RemoteOp } from "./routes/remoteOp";

interface IAPIRouteEntry {
    path: string;
    method: "get" | "post" | "put" | "delete";
    handler: any;
    version?: string;
}
@Injectable()
export class Router {
    private __koaRouter: KoaRouter = new KoaRouter();
    private _apiEntries: IAPIRouteEntry[] = [];

    constructor(private __baseOp: BaseOp, private __localOp: LocalOp, private __remoteOp: RemoteOp) {
        const apiEntries: IAPIRouteEntry[] = [
            { method: "get", path: "/help", handler: this.__baseOp.help },
            { method: "post", path: "/login", handler: this.__baseOp.login },
            { method: "get", path: "/logout", handler: this.__baseOp.logout },
            { method: "get", path: "/userInfo", handler: this.__baseOp.userInfo },
            { method: "get", path: "/getNetType", handler: this.__baseOp.getNetType },
            { method: "post", path: "/shutDown", handler: this.__baseOp.shutDown },
            { method: "get", path: "/cancelShutDown", handler: this.__baseOp.cancelShutDown },
            { method: "get", path: "/version", handler: this.__localOp.getVersion },
            { method: "put", path: "/admin/version", handler: this.__localOp.updateVersion },
            { method: "delete", path: "/admin/version", handler: this.__localOp.deleteVersion },
            { method: "get", path: "/version/query", handler: this.__localOp.queryVersion },
            { method: "get", path: "/package", handler: this.__localOp.getPackage },
            { method: "post", path: "/admin/upload", handler: this.__localOp.postPackage },
            { method: "post", path: "/admin/nodeInfo", handler: this.__localOp.insertNodeInfo },
            { method: "put", path: "/admin/nodeInfo", handler: this.__localOp.updateNodeInfo },
            { method: "get", path: "/admin/nodeInfo", handler: this.__localOp.queryNodeInfo },
            { method: "delete", path: "/admin/nodeInfo", handler: this.__localOp.deleteNodeInfo },
            { method: "post", path: "/admin/nodeInfo/upload", handler: this.__localOp.uploadNodeInfo },
            { method: "post", path: "/user/bindingAccount", handler: this.__remoteOp.bindingAccount },
            { method: "post", path: "/user/setSystemConfig", handler: this.__remoteOp.setSystemConfig },
            { method: "post", path: "/user/getSystemConfig", handler: this.__remoteOp.getSystemConfig },
            { method: "post", path: "/admin/setSystemKey", handler: this.__remoteOp.setSystemKey },
            { method: "put", path: "/admin/nodeAdmin", handler: this.__remoteOp.setNodeAdmin },
            { method: "post", path: "/admin/nodeAdmin", handler: this.__remoteOp.getNodeAdmin },
            { method: "post", path: "/admin/nodeAdmin/upload", handler: this.__remoteOp.uploadNodeAdmin },
        ];
        let r = this.__koaRouter;
        // this will route versioned or non-versioned api path to corresponding handler
        // if `version` field is not specified , version part of generated path will discard
        // this exists to be compatible with former version
        // this entry {version:"v1" , path:"/help" ...} will generate path like `/api/v1/help`
        apiEntries.forEach(x => {
            const path = `/api${x.version || ""}${x.path}`;
            switch (x.method) {
                case "get":
                    r = r.get(path, x.handler);
                    break;
                case "post":
                    r = r.post(path, x.handler);
                    break;
                case "delete":
                    r = r.delete(path, x.handler);
                    break;
                case "put":
                    r = r.put(path, x.handler);
                    break;
            }
        });
        this.__koaRouter = r;
    }

    getKoaRouter() {
        return this.__koaRouter;
    }
}
