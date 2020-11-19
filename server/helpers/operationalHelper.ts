import { Injectable } from '@bfchain/util'
import { NodeManageApi } from './remote/nodeManageApi'
import { CustomError } from './moduleError/customError'
import { NodeIdentityDB } from '../db/nodeIdentityDB'
import { RESPONSE_CODE, ROLE, BCF_ERROR_CODE } from '../common'
import { UserDB } from '../db/userDB'
import { NodeDB } from '../db/nodeDB'
import { GensisBlockInfoDB } from '../db/gensisBlockInfoDB'
import { logger } from '../logger'
import { BFChainGodEyes } from '../typings/types'

@Injectable()
export class OperationalHelper {
    constructor(
        private __nodeManageApi: NodeManageApi,
        private __nodeIdentityDB: NodeIdentityDB,
        private __userDB: UserDB,
        private __nodeDB: NodeDB,
        private __gensisBlockInfoDB: GensisBlockInfoDB
    ) {}

    // /**
    //  * 设置并绑定节点身份
    //  * @param hostname
    //  * @param port
    //  * @param password
    //  * @param creator
    //  * @param gensisBlockSignature
    //  * @param secrets
    //  * @param addresses
    //  */
    // async setAndBindIdentity(
    //     hostname: string,
    //     port: number,
    //     password: string,
    //     creator: string,
    //     gensisBlockSignature: string,
    //     secrets: undefined | { key: string; secondKey?: string }[],
    //     addresses: undefined | string[]
    // ) {
    //     let identityInsertInfos: BFChainGodEyes.NodeIdentity[] = []
    //     let apiResults: BFChainGodEyes.ApiReturnType[] = []
    //     if (secrets && secrets.length && addresses && addresses.length && addresses.length === secrets.length) {
    //         secrets = [...new Set(secrets)]
    //         const results = await this.__nodeManageApi.setDelegate(hostname, port, secrets, password, gensisBlockSignature)
    //         for (let i = 0; i < results.length; i++) {
    //             const apiResult = results[i]
    //             const secret = secrets[i]
    //             const address = addresses[i]
    //             apiResult.data.address = address
    //             apiResults.push(apiResult)
    //             //密码错误,抛错
    //             if (!apiResult.success && apiResult.data && (apiResult.data as any).code === BCF_ERROR_CODE.SYSTEMKEY_INCORRECT)
    //                 throw new CustomError(RESPONSE_CODE.NODE_PASSWORD_WRONG)
    //             const identityInsertInfo: BFChainGodEyes.NodeIdentity = {
    //                 address,
    //                 key: secret.key,
    //                 gensisBlockSignature,
    //                 hostname,
    //                 nodeCreator: creator,
    //                 secondKey: secret.secondKey,
    //                 nodePassword: password,
    //                 // status: NODE_IDENTITY_STATUS.UNBOUND,
    //             }
    //             //成功的状态置为成功
    //             // if (apiResult.success) identityInsertInfo.status = NODE_IDENTITY_STATUS.IS_BINDING
    //             identityInsertInfos.push(identityInsertInfo)
    //         }
    //         //不存在就添加,存在就更新
    //         for (let identityInsertInfo of identityInsertInfos) {
    //             await this.__nodeIdentityDB.model.updateOne(
    //                 {
    //                     address: identityInsertInfo.address,
    //                     gensisBlockSignature,
    //                     hostname,
    //                     // nodeCreator: creator,
    //                 },
    //                 identityInsertInfo,
    //                 { upsert: true }
    //             )
    //         }
    //     }
    //     return apiResults
    // }

    /**
     * 设置并绑定节点身份
     * @param nodeId
     * @param identitiesId
     */
    async bindIdentity(nodeId: string, identitiesId: string[]) {
        let apiResults: BFChainGodEyes.ApiReturnType[] = []
        const nodeInfo = await this.__nodeDB.model.findOne({ _id: nodeId }, { _id: 0, hostname: 1, port: 1, password: 1, gensisBlockSignature: 1 })
        if (!nodeInfo) throw new CustomError(RESPONSE_CODE.NODE_NOT_EXIST)
        const { hostname, port, password, gensisBlockSignature } = nodeInfo
        const identities = await this.__nodeIdentityDB.model.find({ _id: { $in: identitiesId }, nodeId }, { _id: 0, address: 1, key: 1, secondKey: 1 }).lean()
        if (identities && identities.length) {
            const secrets: { key: string; secondKey?: string }[] = []
            const addresses: string[] = []
            for (let identity of identities) {
                const { key, secondKey } = identity
                if (key) {
                    secrets.push({ key: key!, secondKey })
                    addresses.push(identity.address)
                }
            }
            const results = await this.__nodeManageApi.setDelegate(hostname, port, secrets, password, gensisBlockSignature)
            for (let i = 0; i < results.length; i++) {
                const apiResult = results[i]
                const address = addresses[i]
                apiResult.data.address = address
                apiResults.push(apiResult)
                //密码错误,抛错
                if (!apiResult.success && apiResult.data && (apiResult.data as any).code === BCF_ERROR_CODE.SYSTEMKEY_INCORRECT)
                    throw new CustomError(RESPONSE_CODE.NODE_PASSWORD_WRONG)
            }
        }
        return apiResults
    }

    /**
     * 根据nodeIds删除节点及附属身份(只使用id就可以删除,加一个gensisBlockSignature防止删除不在管辖范围内的节点)
     * @param nodeIds
     * @param gensisBlockSignature
     */
    async deleteNodeBatch(nodeIds: string[], gensisBlockSignature: string) {
        // await this.__nodeIdentityDB.model.deleteMany({ nodeId: { $in: nodeIds }, gensisBlockSignature })
        await this.__nodeIdentityDB.model.updateMany(
            { nodeId: { $in: nodeIds } },
            {
                $unset: {
                    key: 1,
                    secondKey: 1,
                    nodeId: 1,
                    nodePassword: 1,
                },
            }
        )
        await this.__nodeDB.model.deleteMany({ _id: { $in: nodeIds }, gensisBlockSignature })
    }

    /**
     * 刪除用戶及相關數據
     * @param uid
     */
    async deleteUser(uid: string) {
        // await this.__nodeIdentityDB.dbDelete({ creator: uid })
        // await this.__nodeDB.dbDelete({ creator: uid })
        await this.__nodeIdentityDB.model.deleteMany({ creator: uid })
        await this.__userDB.dbDelete({ uid })
    }

    /**
     * 用户是否具有该链操作权限
     * @param user
     * @param gensisBlockSignature
     */
    async isCanOperateChain(user: { uid: string; bindingGensisBlockSignatures: string[]; role: ROLE }, gensisBlockSignature: string) {
        //重新去数据库查用户信息,因为token里面解析出来的可能不是最新的
        //现在的token是最新的咯
        // const latestUser = await this.__userDB.model.findOne({ uid: user.uid }, { _id: 0, bindingGensisBlockSignatures: 1, role: 1 })
        // if (!latestUser) throw new CustomError(RESPONSE_CODE.USER_NOT_EXIST)
        return user.role === ROLE.SUPER_ADMIN || user.bindingGensisBlockSignatures.includes(gensisBlockSignature)
    }

    /**
     * 给用户生成添加magics属性
     * @param users
     */
    async generateChainTagsByBindingGensisBlockSignatures(users: { bindingGensisBlockSignatures: string[]; [key: string]: any }[]) {
        const gensisBlockSignatures = []
        for (const user of users) {
            gensisBlockSignatures.push(...user.bindingGensisBlockSignatures)
        }
        const generateMagicObject = async (gensisBlockSignatures: string[]) => {
            const result: { [key: string]: string } = {}
            const gensisBlockSignatureArr = [...new Set(gensisBlockSignatures)]
            for (const gensisBlockSignature of gensisBlockSignatureArr) {
                try {
                    result[gensisBlockSignature] = await this.__gensisBlockInfoDB.getChainTagBySignature(gensisBlockSignature)
                } catch (e) {
                    logger.debug(e)
                    // result[gensisBlockSignature]= null
                }
            }
            return result
        }
        const MagicObject = await generateMagicObject(gensisBlockSignatures)
        for (const user of users) {
            ;(user as any).magics = [] as string[]
            ;(user!.bindingGensisBlockSignatures as string[]).forEach((signature) => {
                if (MagicObject[signature]) (user as any).magics.push(MagicObject[signature])
            })
        }
    }
}
