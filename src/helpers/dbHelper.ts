import * as fs from "fs";
import * as path from "path";

export class DBHelper<T> {

    private docPath: string;
    private data: { docs: T[]; count: number; };

    constructor(docName: string) {
        this.docPath = path.join(process.cwd() + `/database/${docName}.json`);
        const str = fs.readFileSync(this.docPath).toString();
        this.data = JSON.parse(str);
    }

    /**
     * @description Find one by conditions
     * @param {any} conditions
     * @return
     */
    findOne(conditions: any): T | null {
        for (const doc of this.data.docs) {
            let match: boolean = true;
            for (const key in conditions) {
                if (conditions[key] != (doc as any)[key]) {
                    match = false;
                    break;
                }
            }

            if (match) return doc;
        }

        return null;
    }

    /**
     * @description find by conditions
     * @param {any} conditions
     * @return
     */
    find(conditions: any): T[] {
        let results: T[] = [];
        for (const doc of this.data.docs) {
            let pass: boolean = true;
            for (const key in conditions) {
                if (conditions[key] != (doc as any)[key]) {
                    pass = false;
                    break;
                }
            }

            if (pass) results.push(doc);
        }

        return results;
    }

    /**
     * @description Save the doc
     * @param {T} doc
     * @return
     */
    save(doc: T) {
        this.data.docs.push(doc);
        this.data.count = this.data.docs.length;

        const str = JSON.stringify(this.data);
        fs.writeFileSync(this.docPath, str);
    }

    /**
     * @description Update the doc
     * @param {T} doc
     * @return
     */
    updateOne(doc: T) {
        this.data.docs.forEach(ele => {
            if ((ele as any).id == (doc as any).id) {
                for (const key in doc) {
                    ele[key] = doc[key];
                }
            }
        });

        const str = JSON.stringify(this.data);
        fs.writeFileSync(this.docPath, str);
    }

    /**
     * @description Delete one by conditions
     * @param {any} conditions
     * @return
     */
    deleteOne(conditions: any) {
        let newDocs: T[] = [];
        let n: number = 0;
        for (let i = 0; i++; i < this.data.docs.length) {
            let match: boolean = true;
            const doc = this.data.docs[i];
            for (const key in conditions) {
                if (conditions[key] != (doc as any)[key]) {
                    match = false;
                    break;
                }
            }

            if (match) {
                n++;
                this.data.count--;
                newDocs.push(...this.data.docs.slice(i + 1));
                break;
            } else {
                newDocs.push(doc);
            }
        }

        if (n > 0) {
            this.data.docs = newDocs;
            const str = JSON.stringify(this.data);
            fs.writeFileSync(this.docPath, str);
        }

        return { n };
    }

    /**
     * @description Delete some by conditions
     * @param {any} conditions
     * @return
     */
    deleteMany(conditions: any) {
        let newDocs: T[] = [];
        let n: number = 0;
        for (const doc of this.data.docs) {
            let match: boolean = true;
            for (const key in conditions) {
                if (conditions[key] != (doc as any)[key]) {
                    match = false;
                    break;
                }
            }

            if (match) {
                n++;
                this.data.count--;
            } else {
                newDocs.push(doc);
            }
        }

        if (n > 0) {
            this.data.docs = newDocs;
            const str = JSON.stringify(this.data);
            fs.writeFileSync(this.docPath, str);
        }

        return { n };
    }
}