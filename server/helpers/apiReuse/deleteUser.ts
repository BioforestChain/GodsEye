import { Injectable, bindThis } from '@bfchain/util'
import { NodeIdentityDB } from '../../db/nodeIdentityDB'
import { NodeDB } from '../../db/nodeDB'
import { UserDB } from '../../db/userDB'

@Injectable()
export class DeleteUserApi {
    constructor(private __userDB: UserDB, private __nodeDB: NodeDB, private __nodeIdentityDB: NodeIdentityDB) {}

    /**
     * 刪除用戶及相關數據
     * @param uid
     */
    async execute(uid: string) {
        // await this.__nodeIdentityDB.dbDelete({ creator: uid })
        // await this.__nodeDB.dbDelete({ creator: uid })
        await this.__userDB.dbDelete({ uid })
    }
}
