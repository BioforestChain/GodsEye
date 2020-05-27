import { Injectable } from "@bfchain/util";
import { FilterQuery, Model, Document, ModelOptions } from "mongoose";
import { mongoApi } from "./mongo/mongoApi";

@Injectable()
export abstract class Database<T extends Document> {
    protected __tableSchema: Model<T>;
    protected __dbName: string;
    constructor(tableSchema: Model<T>, dbName: string) {
        this.__tableSchema = tableSchema;
        this.__dbName = dbName;
    }

    async getData(args: any) {
        const docs = await mongoApi.getData(this.__tableSchema, { ...args });
        if (docs && docs[0]) {
            return docs[0];
        } else {
            return undefined;
        }
    }

    async getDataByCondition(queryCondition: any, sortCondition?: any) {
        return await mongoApi.commonQueryData(this.__tableSchema, queryCondition, sortCondition);
    }

    async getDataByOffsetAndLimit(condition: any, filterData: any, sortedData: any, offset: number, limit: number) {
        return await mongoApi.getDataByOffsetAndLimit(this.__tableSchema, condition, filterData, sortedData, offset, limit);
    }

    async getCounts(condition: any) {
        return await mongoApi.countTable(this.__tableSchema, condition);
    }

    async dbSave(dataList: any[], option: { ordered?: boolean; rawResult?: boolean } & ModelOptions = {}) {
        const result = await mongoApi.insertData(this.__tableSchema, dataList, option);
        if (!result) {
            throw new Error(`${this.__dbName} dbSave fail, dataList:${JSON.stringify(dataList)}, result is null}`);
        }
        if (result.result.ok !== 1) {
            throw new Error(`${this.__dbName} dbSave fail, dataList:${JSON.stringify(dataList)}, insertCount:${result.result.n}}`);
        }
    }

    async dbUpdate(filter: FilterQuery<any>, updateCondion: any) {
        const { result } = await mongoApi.updateByMyself(this.__tableSchema, filter, updateCondion);
        if (result.nModified !== 1) {
            throw new Error(`${this.__dbName} dbUpdate fail, filter:${JSON.stringify(filter)}, updateCondion:${JSON.stringify(updateCondion)}`);
        }
    }

    async dbDelete(condition: any) {
        const { result } = await mongoApi.deleteData(this.__tableSchema, condition);
        if (result.ok !== 1) {
            throw new Error(`${this.__dbName} dbDelete fail, condition:${JSON.stringify(condition)}, deleteCount:${result.n}`);
        }
    }

    async findOneAndDelete(condition: any) {
        const result: T = await mongoApi.findOneAndDeleteAsync(this.__tableSchema, condition);
        if (!result) {
            throw new Error(`${this.__dbName} findOneAndDelete fail, condition:${JSON.stringify(condition)}`);
        }
        return result;
    }
}
