import { ModuleStroge } from "@bfchain/util";

class moduleMapHelper {
    private _moduleMap?: ModuleStroge;
    get moduleMap() {
        if (!this._moduleMap) {
            this._moduleMap = new ModuleStroge();
        }
        return this._moduleMap;
    }
    constructor() {}
}

export const helper = new moduleMapHelper();
