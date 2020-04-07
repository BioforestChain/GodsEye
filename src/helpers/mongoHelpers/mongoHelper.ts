// import * as mongoose from "mongoose";
// import * as bluebird from "bluebird";
import { baseUtil } from "../baseUtil";
import { connection, Document, Model, connect } from "mongoose";
import { ConfigHelper } from "../config/configHelper";
import { logger } from "../../logger";
import { initDataBase } from "./mongoDatabase";
import { Injectable } from "@bfchain/util";
import {
    CollectionBulkWriteOptions,
    BulkWriteOpResultObject,
    FilterQuery,
    UpdateWriteOpResult,
    InsertWriteOpResult,
} from "mongodb";
import { MongoModel } from "../../models/mongoModel";
const configHelper = new ConfigHelper();
const mongoTimeout = configHelper.baseConfig.mongoDb.timeout;
// (<any>mongoose).Promise = bluebird;

const appConfig = configHelper.baseConfig;

// [
//     {:code_name => 'InterruptedAtShutdown', :code => 11600},
//     {:code_name => 'InterruptedDueToReplStateChange', :code => 11602},
//     {:code_name => 'NotMaster', :code => 10107},
//     {:code_name => 'NotMasterNoSlaveOk', :code => 13435},
//     {:code_name => 'NotMasterOrSecondary', :code => 13436},
//     {:code_name => 'PrimarySteppedDown', :code => 189},
//     {:code_name => 'ShutdownInProgress', :code => 91},
//     {:code_name => 'HostNotFound', :code => 7},
//     {:code_name => 'HostUnreachable', :code => 6},
//     {:code_name => 'NetworkTimeout', :code => 89},
//     {:code_name => 'SocketException', :code => 9001},
//   ].freeze
@Injectable()
export class MongoHelper {
    private _isConnect = false;
    get mongoDb() {
        if (!this._isConnect) {
            this.connect();
            this._isConnect = true;
        }
        return this._mongoDb;
    }
    private _mongoDb: MongoModel;
    constructor() {
        this._mongoDb = connection as any;
        this._mongoDb.on("error", err => {
            logger.error(err);
            throw err;
        });
        initDataBase(this._mongoDb);
    }

    connect() {
        const mongoDbUrl = configHelper.getMongoDbPath();
        connect(mongoDbUrl, {
            poolSize: 200,
            socketTimeoutMS: mongoTimeout,
            connectTimeoutMS: mongoTimeout,
            useNewUrlParser: true,
            authSource: "admin",
            autoReconnect: true,
            // useMongoClient: true // not required for mongoose > v5.0.2
        });
    }

    readonly ERROR_CODE: {
        [errorCode: string]: boolean;
    } = {
        11600: true,
        11602: true,
        10107: true,
        13435: true,
        13436: true,
        189: true,
        91: true,
        7: true,
        6: true,
        89: true,
        9001: true,
    };

    /**
     * 向mongodb数据库插入数据
     * @param tableSchema  表模型引用
     * @param dataList 数据数组[{},{}...]
     */
    async insertData<T extends Document>(
        tableSchema: Model<T>,
        dataList: any[],
    ): Promise<InsertWriteOpResult<T> | undefined> {
        if (!(tableSchema && tableSchema.modelName)) {
            throw new Error(`必须传入一个已经存在的表的对象: ${tableSchema}`);
        }
        if (dataList && dataList instanceof Array) {
            // FIXME: 直接报错 ?
            if (dataList.length === 0) {
                return;
            }
            // try {
            return await tableSchema.collection.insertMany(dataList);
            // } catch (err) {
            //     if (this.__checkError(err)) {
            //         await baseUtil.sleep(1000);
            //         return await this.insertData(tableSchema, dataList);
            //     } else {
            //         throw err;
            //     }
            // }
        } else {
            throw new Error("插入数据时需要提供数组对象");
        }
    }

    private __checkError(err: any) {
        const code: string | undefined = err ? err.code : undefined;
        if (err.name === "MongoNetworkError" || (code && this.ERROR_CODE[code])) {
            return true;
        } else {
            return false;
        }
    }

    /**
     * 自定义条件进行进行更新操作
     * @param {*} tableSchema
     * @param {*} filter
     * @param {*} data
     */
    async updateByMyself<T extends Document>(
        tableSchema: Model<T>,
        filter: FilterQuery<any>,
        updateCondi: any,
    ): Promise<UpdateWriteOpResult> {
        // try {
        if (filter) {
            // try {
            return await tableSchema.collection.updateOne(filter, updateCondi, {});
            // } catch (err) {
            //     if (this.__checkError(err)) {
            //         await baseUtil.sleep(1000);
            //         return await this.updateByMyself(tableSchema, filter, updateCondi);
            //     } else {
            //         throw err;
            //     }
            // }
        } else {
            throw "updateData need filter";
        }
        // } catch (err) {
        //     logger.error(err);
        // }
    }

    /**
     * 自定义条件进行进行更新操作
     * @param {*} tableSchema
     * @param {*} filter
     * @param {*} data
     */
    async updateByMyselfWithMulti<T extends Document>(
        tableSchema: Model<T>,
        filter: FilterQuery<any>,
        updateCondi: any,
    ): Promise<void> {
        if (filter) {
            // try {
            // FIXME: 应该是 upsert ?
            // return await tableSchema.collection.updateMany(filter, updateCondi, { upsert: true });
            return await tableSchema.collection.updateMany(filter, updateCondi, {
                multi: true,
            } as any);
            // } catch (err) {
            //     if (this.__checkError(err)) {
            //         await baseUtil.sleep(1000);
            //         return await this.updateByMyselfWithMulti(tableSchema, filter, updateCondi);
            //     } else {
            //         throw err;
            //     }
            // }
        } else {
            throw "updateData need filter";
        }
    }

    /**
     * 如果找不到就新增更新
     * @param {*} tableSchema
     * @param {*} filter
     * @param {*} data
     */
    async upsertByMyself<T extends Document>(
        tableSchema: Model<T>,
        filter: FilterQuery<any>,
        updateCondi: any,
    ): Promise<UpdateWriteOpResult> {
        // try {
        if (filter) {
            // try {
            return await tableSchema.collection.updateOne(filter, updateCondi, { upsert: true });
            // } catch (err) {
            //     if (this.__checkError(err)) {
            //         await baseUtil.sleep(1000);
            //         return await this.upsertByMyself(tableSchema, filter, updateCondi);
            //     } else {
            //         throw err;
            //     }
            // }
        } else {
            throw "updateData need filter";
        }
        // } catch (err) {
        //     logger.error(err);
        // }
    }

    /**
     * 删除数据
     * @param tableSchema 表模型引用
     * @param filter 查询条件
     */
    async deleteData<T extends Document>(tableSchema: Model<T>, filter: any): Promise<any> {
        if (tableSchema && filter) {
            try {
                return await tableSchema.deleteMany(filter);
            } catch (err) {
                if (this.__checkError(err)) {
                    await baseUtil.sleep(1000);
                    return await this.deleteData(tableSchema, filter);
                } else {
                    throw err;
                }
            }
        } else {
            throw "deleteData need filter";
        }
    }
    /**
     * 查询数据
     * @param tableSchema 表模型引用
     * @param filterData 查询条件 {a:1,b:2}
     * @param sortedData 排序条件 {a:1,b:-1}
     * @param page 第几页
     * @param pageSize 每页多少条，传入0时表示不分页
     */
    async getData<T extends Document>(
        tableSchema: Model<T>,
        filterData: any,
        sortedData?: any,
        page?: number,
        pageSize?: number,
        projection: object = {},
    ): Promise<T[]> {
        if (tableSchema) {
            if (!tableSchema.find) {
                throw "请提供一个有效的表模型";
            }
        } else {
            throw "需要提供有一个有效的表";
        }
        if (!page) {
            page = 1;
        }
        page = page <= 0 ? 1 : page;

        if (!sortedData) {
            sortedData = { _id: 1 };
        }

        // 每页数量为零表示不分页
        if (pageSize && pageSize > 0) {
            const limitPerQuery: number = appConfig.mongoDb.limitPerQuery;
            const _pageSize = pageSize > limitPerQuery ? limitPerQuery : pageSize;
            try {
                return await tableSchema
                    .find(filterData, projection)
                    .skip(_pageSize * (page - 1))
                    .limit(_pageSize)
                    .sort(sortedData);
            } catch (err) {
                if (this.__checkError(err)) {
                    await baseUtil.sleep(1000);
                    return await this.getData(
                        tableSchema,
                        filterData,
                        sortedData,
                        page,
                        _pageSize,
                        projection,
                    );
                } else {
                    throw err;
                }
            }
        } else {
            try {
                const listOfData = await tableSchema.find(filterData, projection).sort(sortedData);
                return listOfData;
            } catch (err) {
                if (this.__checkError(err)) {
                    await baseUtil.sleep(1000);
                    return await this.getData(
                        tableSchema,
                        filterData,
                        sortedData,
                        page,
                        pageSize,
                        projection,
                    );
                } else {
                    throw err;
                }
            }
        }
    }

    /**
     * 查询数据
     * @param tableSchema 表模型引用
     * @param queryData 查询条件 {a:1,b:2}
     * @param filterData 过滤条件 {_id: 0,height:1}
     * @param sortedData 排序条件 {a:1,b:-1}
     * @param offset 第offset+1条开始
     * @param limit 读取多少条
     */
    async getDataByOffsetAndLimit<T extends Document>(
        tableSchema: Model<T>,
        queryData: any,
        filterData: any,
        sortedData: any,
        offset: number,
        limit: number,
    ): Promise<T[]> {
        // try {
        offset = offset < 0 ? 0 : offset;
        // 内部调用不做限制 by zhongting
        // limit = limit > 100 ? 100 : limit;

        if (!sortedData) {
            sortedData = { _id: 1 };
        }
        if (!filterData) {
            filterData = {};
        }
        try {
            const listOfData = await tableSchema
                .find(queryData, filterData)
                .skip(offset)
                .limit(limit)
                .sort(sortedData);
            if (!listOfData) {
                throw new Error(`Failed to get data`);
            }
            return listOfData;
        } catch (err) {
            if (this.__checkError(err)) {
                await baseUtil.sleep(1000);
                return await this.getDataByOffsetAndLimit(
                    tableSchema,
                    queryData,
                    filterData,
                    sortedData,
                    offset,
                    limit,
                );
            } else {
                throw err;
            }
        }
        // } catch (err) {
        //     logger.error(err);
        // }
    }

    /**
     * 查询一条数据
     * @param tableSchema 表模型引用
     * @param filterData 查询条件 {a:1,b:2}
     * @param sortedData 排序条件 {a:1,b:-1}
     */
    async findOne<T extends Document>(
        tableSchema: Model<T>,
        filterData: FilterQuery<any>,
    ): Promise<T> {
        // let list = await this.getData(tableSchema, filterData, sortedData, 1, 1);
        try {
            const _data = await tableSchema.collection.findOne(filterData);
            if (!_data) {
                throw "no find";
            } else {
                return _data;
            }
        } catch (err) {
            if (this.__checkError(err)) {
                await baseUtil.sleep(1000);
                return await this.findOne(tableSchema, filterData);
            } else {
                throw err;
            }
        }
    }

    /**
     * 统计指定表指定记录的数量
     * @param tableSchema
     * @param filterData
     */
    async countTable<T extends Document>(tableSchema: Model<T>, filterData: any): Promise<number> {
        if (!tableSchema) throw "no tableSchema";
        try {
            const count = await tableSchema.countDocuments(filterData);
            return count;
        } catch (err) {
            if (this.__checkError(err)) {
                await baseUtil.sleep(1000);
                return await this.countTable(tableSchema, filterData);
            } else {
                throw err;
            }
        }
    }

    async findOneAndDeleteAsync<T extends Document>(
        tableSchema: any,
        ...args: any[]
    ): Promise<any> {
        try {
            return await tableSchema.findOneAndRemove(...args);
        } catch (err) {
            if (this.__checkError(err)) {
                await baseUtil.sleep(1000);
                return await this.findOneAndDeleteAsync(tableSchema, ...args);
            } else {
                throw err;
            }
        }
    }

    async bulkWriteAsync<T extends Document>(
        tableSchema: Model<T>,
        operations: object[],
        options: CollectionBulkWriteOptions,
    ): Promise<BulkWriteOpResultObject> {
        // try {
        return await tableSchema.collection.bulkWrite(operations, options);
        // } catch (err) {
        //     if (this.__checkError(err)) {
        //         await baseUtil.sleep(1000);
        //         return await this.bulkWriteAsync(tableSchema, operations, options);
        //     } else {
        //         throw err;
        //     }
        // }
    }

    /**
     * 通用获取大量数据接口
     *
     * @param {*} schemaName
     * @param {*} queryCondition
     * @param {*} sortCondition
     */
    async commonQueryData<T extends Document>(
        tableSchema: Model<T>,
        queryCondition: any,
        sortCondition?: any,
    ) {
        let page = 1;
        let isFinish = false;
        const results: T[] = [];
        const limitPerQuery = appConfig.mongoDb.limitPerQuery;
        do {
            try {
                const rows = await this.getData(
                    tableSchema,
                    queryCondition,
                    sortCondition,
                    page,
                    limitPerQuery,
                );
                const len = rows.length;

                if (len === 0) {
                    isFinish = !isFinish;
                    break;
                }
                for (let i = 0; i < len; i++) {
                    results[results.length] = rows[i];
                }
                page++;
            } catch (e) {
                isFinish = !isFinish;
                throw e;
            }
        } while (!isFinish);

        return results;
    }
}
