import fetch from 'node-fetch'
import { EventEmitterPro, Injectable } from '@bfchain/util'
import { logger } from '../logger'
import { configHelper } from './config/configHelper'
import { LARK_CONFIG } from '../common'
import { BFChainGodEyes } from '../typings/types'

const { ACCESSTOKEN_URL, SENDMSG_URL, APPSECRET } = LARK_CONFIG
// const GROUPID = process.env.NODE_ENV === 'dev' ? LARK_CONFIG.DEV_GROUPID : LARK_CONFIG.PROD_GROUPID
const GROUPID = LARK_CONFIG.TEST_GROUPID
// const GROUPID = LARK_CONFIG.MAIN_GROUPID
// /**获取飞书机器人的access_token */
// const ACCESSTOKEN_URL = 'https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal/'
// /**通过机器人发送信息 */
// const SENDMSG_URL = 'https://open.feishu.cn/open-apis/message/v4/send/'
// /**获取群id */
// const GETGROUPLIST_URL = 'https://open.feishu.cn/open-apis/chat/v4/list'
// /**上线敢死队的id */
// // const GROUPID = 'oc_ab703a5f429381a37b2df50ff757c5d0'
// /**上帝之眼群id */
// const GROUPID = 'oc_cc5081aba52b1d2923615ab9f1fc27e0'
// /**机器人的appid */
// const APPSECRET = {
//     app_id: 'cli_9e0a23b479a8d00e',
//     app_secret: 'EKi2p6wyXkLtOURrcuGTagOrezF4es7N',
// }

@Injectable()
export class LarkHelper extends EventEmitterPro<BFChainGodEyes.LarkHelperEvent> {
    accessToken!: string
    /**过期时间 */
    expire = 0
    constructor() {
        super()
        if (configHelper.baseConfig.notice.larkEnable === true) {
            // if (false) {
            this.on('sendMsg', async (msg) => {
                await this.sendMsg(msg)
            })
        }
    }
    async getRequest(url: string, headers: any) {
        const res = await fetch(url, { method: 'GET', headers })
        return await res.json()
    }
    async portRequest(url: string, headers: any, body: string) {
        const res = await fetch(url, { method: 'POST', body, headers })
        return await res.json()
    }

    async getAccessToken() {
        const now = new Date().getTime()
        // 如果现在的时间大于过期的时间，则重新获取access_token
        if (now > this.expire) {
            const result = await this.portRequest(ACCESSTOKEN_URL, { 'Content-Type': 'application/json' }, JSON.stringify(APPSECRET))
            // 更新过期时间与access_token
            this.expire = now + result.expire * 1000
            this.accessToken = result.tenant_access_token
        }
        return this.accessToken
    }
    // 99991663
    async sendMsg(msg: string) {
        try {
            const authHeaders = { Authorization: `Bearer ${await this.getAccessToken()}` }
            /**msg为消息 */
            const obj = { chat_id: GROUPID, msg_type: 'text', content: { text: msg } }
            await this.portRequest(SENDMSG_URL, authHeaders, JSON.stringify(obj))
        } catch (err) {
            logger.error(`send ${msg} error `, err)
        }
    }
}
