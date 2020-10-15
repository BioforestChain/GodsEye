import { Injectable } from '@bfchain/util'
import { NodeManageApi } from './remote/nodeManageApi'
import { CustomError } from './moduleError/customError'
import { NodeIdentityDB } from '../db/nodeIdentityDB'
import { RESPONSE_CODE, ROLE } from '../common'
import { UserDB } from '../db/userDB'
import { NodeDB } from '../db/nodeDB'

@Injectable()
export class OperationalHelper {
    constructor(private __nodeManageApi: NodeManageApi, private __nodeIdentityDB: NodeIdentityDB, private __userDB: UserDB, private __nodeDB: NodeDB) {}

    /**
     * 添加或更新节点身份
     * @param hostname
     * @param port
     * @param password
     * @param creator
     * @param magic
     * @param secrets
     * @param addresses
     */
    async addIdentity(
        hostname: string,
        port: number,
        password: string,
        creator: string,
        magic: string,
        secrets: undefined | string[],
        addresses: undefined | string[]
    ) {
        let identityInsertInfos: BFChainGodEyes.NodeIdentity[] = []
        let apiResults: BFChainGodEyes.ApiReturnType[] = []
        if (secrets && secrets.length && addresses && addresses.length && addresses.length === secrets.length) {
            secrets = [...new Set(secrets)]
            const results = await this.__nodeManageApi.setDelegate(hostname, port, secrets, password)
            for (let i = 0; i < results.length; i++) {
                const apiResult = results[i]
                const secret = secrets[i]
                const address = addresses[i]
                apiResult.data.address = address
                apiResults.push(apiResult)
                //密码错误,抛错
                if (!apiResult.success && apiResult.data && (apiResult.data as any).code === 'BFT_MOB_BUS_MODULES_SYSTEM_1050')
                    throw new CustomError(RESPONSE_CODE.NODE_PASSWORD_WRONG)
                const identityInsertInfo: BFChainGodEyes.NodeIdentity = {
                    address,
                    key: secret,
                    magic,
                    hostname,
                    nodeCreator: creator,
                    // status: NODE_IDENTITY_STATUS.UNBOUND,
                }
                //成功的状态置为成功
                // if (apiResult.success) identityInsertInfo.status = NODE_IDENTITY_STATUS.IS_BINDING
                identityInsertInfos.push(identityInsertInfo)
            }
            //不存在就添加,存在就更新
            for (let identityInsertInfo of identityInsertInfos) {
                await this.__nodeIdentityDB.model.updateOne(
                    {
                        address: identityInsertInfo.address,
                        magic,
                        hostname,
                        nodeCreator: creator,
                    },
                    identityInsertInfo,
                    { upsert: true }
                )
            }
        }
        return apiResults
    }

    /**
     * 根据hostnames删除节点及附属身份
     * @param hostnames
     * @param magic
     */
    async deleteNodeBatch(hostnames: string[], magic: string) {
        await this.__nodeIdentityDB.dbDelete({ hostname: { $in: hostnames }, magic })
        await this.__nodeDB.dbDelete({ hostname: { $in: hostnames }, magic })
    }

    /**
     * 刪除用戶及相關數據
     * @param uid
     */
    async deleteUser(uid: string) {
        // await this.__nodeIdentityDB.dbDelete({ creator: uid })
        // await this.__nodeDB.dbDelete({ creator: uid })
        await this.__userDB.dbDelete({ uid })
    }

    /**
     * 用户是否具有该链操作权限
     * @param user
     * @param magic
     */
    async isCanOperateChain(user: { bindingMagics: string[]; role: ROLE }, magic: string) {
        return user.role === ROLE.SUPER_ADMIN || user.bindingMagics.includes(magic)
    }
}
