import { Injectable, bindThis } from '@bfchain/util'
import { NodeManageApi } from '../remote/nodeManageApi'
import { CustomError, BadRequestError } from '../moduleError/customError'
import { coreHelper } from '../coreFactory'
import { NodeIdentityDB } from '../../db/nodeIdentityDB'
import { CHAIN_API_PATH, SYSTEMVERIFYTYPE, HTTP_STATUS_CODE, RESPONSE_CODE, NODE_IDENTITY_STATUS } from '../../common'

@Injectable()
export class AddIdentityApi {
    constructor(private __nodeManageApi: NodeManageApi, private __nodeIdentityDB: NodeIdentityDB) {}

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
    async execute(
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
            apiResults = await this.__nodeManageApi.setDelegate(hostname, port, secrets, password)
            for (let i = 0; i < apiResults.length; i++) {
                const apiResult = apiResults[i]
                //密码错误,抛错
                if (!apiResult.success && apiResult.error && (apiResult.error as any).code === 'BFT_MOB_BUS_MODULES_SYSTEM_1050')
                    throw new CustomError(RESPONSE_CODE.NODE_PASSWORD_WRONG)
                const secret = secrets[i]
                const address = addresses[i]
                const identityInsertInfo: BFChainGodEyes.NodeIdentity = {
                    address,
                    key: secret,
                    magic,
                    hostname,
                    nodeCreator: creator,
                    status: NODE_IDENTITY_STATUS.UNBOUND,
                }
                //成功的状态置为成功
                if (apiResult.success) identityInsertInfo.status = NODE_IDENTITY_STATUS.IS_BINDING
                identityInsertInfos.push(identityInsertInfo)
            }
            console.log('identityInsertInfos:', identityInsertInfos)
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
}
