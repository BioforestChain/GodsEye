import { Injectable } from '@bfchain/util'
import { Connection } from 'mongoose'

@Injectable()
export class ChainDataQueryUtil {
    constructor() {}

    async queryAssetsByHeight(connect: Connection, dbName: string, address: string, height: number, lastHeightData?: any) {
        const result = await connect
            .collection('mem_accountsassets')
            .find({ address })
            .toArray()
        return result
    }
}
