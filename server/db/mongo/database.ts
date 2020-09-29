import { Injectable } from '@bfchain/util'
import { FilterQuery, Model, Document } from 'mongoose'
import { CollectionInsertManyOptions } from 'mongodb'
import { mongoApi } from './mongoApi'

@Injectable()
export abstract class Database<T extends Document> {
    protected __model: Model<T>
    protected __dbName: string
    constructor(model: Model<T>, dbName: string) {
        this.__model = model
        this.__dbName = dbName
    }

    get model() {
        return this.__model
    }

    /**
     * 获取数据库内符合查询条件的第一条数据
     *
     * @param condition 查询条件
     * @param sortedData 排序条件
     * @param project 返回字段筛选
     * @return 符合条件的第一条数据
     */
    async getOneData(condition: any, sortedData?: any, project?: any) {
        return await this.model
            .findOne(condition, project)
            .sort(sortedData)
            .lean()
        // const docs = await this.getDatas(condition, sortedData)
        // if (docs && docs[0]) {
        //     return docs[0]
        // } else {
        //     return undefined
        // }
    }

    // /**
    //  * 获取数据库内符合查询条件的所有数据
    //  *
    //  * @param condition 查询条件
    //  * @param sortedData 排序条件
    //  * @return 符合条件的所有数据
    //  */
    // async getDatas(condition: any, sortedData?: any) {
    //     return await mongoApi.commonQueryData(this.__model, condition, sortedData)
    // }

    /**
     * 获取数据库内符合查询条件的offset偏移后的limit个数据
     *
     * @param condition 查询条件
     * @param filterData 过滤条件
     * @param sortedData 排序条件
     * @param offset 集群中所有符合条件数据的总偏移
     * @param limit 获取的数据总数
     * @return 符合条件的数据
     */
    async getDataByOffsetAndLimit(condition: any, filterData: any, sortedData: any, offset: number, limit: number) {
        return await mongoApi.getDataByOffsetAndLimit(this.__model, condition, filterData, sortedData, offset, limit)
    }

    /**
     * 获取数据库内符合查询条件的数据总条数
     *
     * @param condition 查询条件
     * @return 总条数
     */
    async getCounts(condition: any) {
        return await mongoApi.countTable(this.__model, condition)
    }

    /**
     * 插入数据
     *
     * @param dataList 要插入的数据
     * @param option 数据库选项
     */
    async dbInsert(dataList: any[], option?: CollectionInsertManyOptions) {
        const result = await mongoApi.insertData(this.__model, dataList, option)
        if (!result) {
            throw new Error(`${this.__dbName} dbSave fail, dataList:${JSON.stringify(dataList)}, result is null}`)
        }
        if (result.result.ok !== 1) {
            throw new Error(`${this.__dbName} dbSave fail, dataList:${JSON.stringify(dataList)}, insertCount:${result.result.n}}`)
        }
    }

    /**
     * 更新数据
     *
     * @param condition 查询条件
     * @param updateCondion 更新数据的条件
     */
    async dbUpdate(condition: FilterQuery<any>, updateCondion: any) {
        const { result } = await mongoApi.updateByMyself(this.__model, condition, updateCondion)
        if (result.nModified !== 1) {
            throw new Error(`${this.__dbName} dbUpdate fail, filter:${JSON.stringify(condition)}, updateCondion:${JSON.stringify(updateCondion)}`)
        }
    }

    /**
     * 删除数据
     *
     * @param condition 查询条件
     */
    async dbDelete(condition: any) {
        const { result } = await mongoApi.deleteData(this.__model, condition)
        if (result.ok !== 1) {
            throw new Error(`${this.__dbName} dbDelete fail, condition:${JSON.stringify(condition)}, deleteCount:${result.n}`)
        }
        return result
    }

    /**
     * 获取并删除一条
     * 数据
     *
     * @param condition 查询条件
     * @return 获得的数据
     */
    async findOneAndDelete(condition: any) {
        const result: T = await mongoApi.findOneAndDeleteAsync(this.__model, condition)
        if (!result) {
            throw new Error(`${this.__dbName} findOneAndDelete fail, condition:${JSON.stringify(condition)}`)
        }
        return result
    }
}
