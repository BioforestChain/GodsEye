import { Injectable, bindThis } from '@bfchain/util'
import { NodeIdentityDB } from '../../db/nodeIdentityDB'
import { NodeDB } from '../../db/nodeDB'

@Injectable()
export class DeleteNodeBatchApi {
    constructor(private __nodeDB: NodeDB, private __nodeIdentityDB: NodeIdentityDB) {}

    /**
     * 根据hostnames删除节点及附属身份
     * @param hostnames
     * @param magic
     * @param creator
     */
    async execute(hostnames: string[], magic: string, creator: string) {
        await this.__nodeIdentityDB.dbDelete({ hostname: { $in: hostnames }, magic, nodeCreator: creator })
        await this.__nodeDB.dbDelete({ hostname: { $in: hostnames }, magic, creator })
    }
}
