import * as fs from "fs";
import { Version } from "../models/version";

const docPath = "/data/versions.json";
const fullPath = process.cwd() + docPath;

class DataHelper {

    private versions: any[];
    private count: number;

    constructor() {
        const str = fs.readFileSync(fullPath).toString();
        const data = JSON.parse(str);
        this.versions = data.docs;
        this.count = data.count;
    }

    /**
     * @description Find one by conditions
     * @param {any} conditions
     * @return
     */
    findOne(conditions: any) {
        for (const version of this.versions) {
            let pass: boolean = true;
            for (const key in conditions) {
                if (conditions[key] != version[key]) {
                    pass = false;
                    break;
                }
            }

            if (pass) return version;
        }

        return null;
    }

    /**
     * @description find by conditions
     * @param {any} conditions
     * @return
     */
    find(conditions: any) {
        let results: any[] = [];
        for (const version of this.versions) {
            let pass: boolean = true;
            for (const key in conditions) {
                if (conditions[key] != version[key]) {
                    pass = false;
                    break;
                }
            }

            if (pass) results.push(version);
        }

        return results;
    }
}

export const dataHelper = new DataHelper();