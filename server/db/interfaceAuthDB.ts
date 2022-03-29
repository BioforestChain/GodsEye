import { Injectable } from "@bfchain/util";
import { baseUtil } from "../helpers/utils";
import { Database } from "./mongo/database";
import { VERSION_USE, PACKAGE_OS, SERVER_INFO_CACHE_DURATION_TIME } from "../common";
import { MongoClient } from "./mongo/MongoClient";
import { UpdateQuery } from "mongoose";
import { CacheHelper } from "../helpers/cacheHelper";
import { IInterface } from "../typings/interface";
import { underline } from "colors";

@Injectable()
export class InterfaceAuthDB extends Database<BFChainGodEyesMongoModel.InterfaceAuthMongoModel> {
    cacheName = CacheHelper.NAMES.USER_INTERFACE_AUTH;
    constructor(private _mongoClient: MongoClient, private __cacheHelper: CacheHelper) {
        super(_mongoClient.mongoDb.modInterfaceAuth, "interfaceAuthDB");
    }

    async insertInterfaceAuth(info: BFChainGodEyes.InterfaceAuth) {
        await this.model.insertMany([info]);
    }

    async listInterface() {
        const InterfaceAuth = await this.model.find({}).lean();
          // 缓存用户数据防止所有api权限请求打进数据库
          this._mapInterfaceArr(InterfaceAuth as IInterface[]);
        return InterfaceAuth;
    }

    async getUserInterfaceAuth(myAuth: number) {
        const userAuth = await this.model.find({
            "auth": {
                $bitsAllSet: myAuth
            }
        }, { method: 0, canModify: 0, updatedAt: 0, _id: 0 });
    }

    async getInterfaceAuthByName(interfaceName: string) {
        const InterfaceAuth = await this.model.findOne({ interfaceName }).lean();
        return InterfaceAuth;
    }
    async updateInterfaceAuth(filter: Partial<BFChainGodEyes.InterfaceAuth>, updateData: UpdateQuery<BFChainGodEyesMongoModel.InterfaceAuthInsertModel>) {
        const interfaceArr = this.__cacheHelper.getData(this.cacheName);
        const interfaceName = filter.interfaceName!;
        if (interfaceArr[interfaceName] !== undefined) {
            interfaceArr[interfaceName].auth = updateData.auth;
            this.__cacheHelper.setCache(this.cacheName, interfaceArr, SERVER_INFO_CACHE_DURATION_TIME);
        }
        return await this.model.updateMany(filter, updateData);
    }
    _mapInterfaceArr(userAuth:IInterface[]) {
        const _InterfaceMaps:{
         [index:string]: IInterface
        } = {}; 
         userAuth.map((element)=> {
           _InterfaceMaps[element.interfaceName] = element;
        })
        this.__cacheHelper.setCache(this.cacheName, _InterfaceMaps, SERVER_INFO_CACHE_DURATION_TIME);
    }
}
