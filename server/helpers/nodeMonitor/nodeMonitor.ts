import { configHelper } from '../config/configHelper'
import { Injectable } from '@bfchain/util'
import { NodeDB } from '../../db/nodeDB'
import { NodeManageApi } from '../remote/nodeManageApi'
import { UserDB } from '../../db/userDB'
import { BFChainGodEyes } from '../../typings/types'
import { logger } from '../../logger'
import { ROLE, PROMBLE_TYPE } from '../../common'
import { LogOpHelper } from '../logOpHelper'

type NodeShowInfo = { _id: string; name?: string; hostname: string }
type ProblematicNodeCollection = { cpu: Set<NodeShowInfo>; disk: Set<NodeShowInfo>; memory: Set<NodeShowInfo>; behindHeight: Set<NodeShowInfo> }

@Injectable({ singleton: true })
export class NodeMonitor {
    constructor(private __nodeDB: NodeDB, private __nodeManageApi: NodeManageApi, private __userDB: UserDB, private __logOpHelper: LogOpHelper) {
        //todo 整一个专门检查配置的地方
        const config = configHelper.baseConfig
        if (!configHelper.baseConfig.notice) {
            configHelper.baseConfig.notice = {
                larkEnable: false,
                emailEnable: false,
                nodeMonitor: {
                    cpu: 0,
                    disk: 0,
                    memory: 0,
                    behindHeight: 0,
                    noticeCycle: 12,
                },
            }
        }
        configHelper.setBaseConfig(config, true)
    }

    private __checkInterval: number = 5 * 60 * 1000
    /**冷却的节点id和冷却结束时间,冷却期间只是不发邮件,飞书推送照旧 */
    private __cdMap: Map<string, number> = new Map()
    /**节点列表 */
    private __nodeList: BFChainGodEyes.NodeInfo[] = []
    /**问题节点map */
    private __problematicNodeMap: Map<string, ProblematicNodeCollection> = new Map()
    /**节点高度信息 */
    private __nodeHeightMap: Map<string, { height: number; name?: string; hostname: string; gensisBlockSignature: string }> = new Map()
    /**最高节点高度 */
    private __maxHeightMap: Map<string, number> = new Map()
    /**节点状态信息 */
    private __nodeStatusInfo: Map<string, any> = new Map()
    /**初始化问题节点map */
    private __initNodeStatusInfoMap() {
        this.__nodeStatusInfo = new Map()
    }
    /**初始化问题节点map */
    private __initProblematicNodeMap() {
        this.__problematicNodeMap = new Map()
    }

    /**
     * 获取问题节点
     * @param gensisBlockSignature
     */
    getProblemticNodesAndStatusByGensisBlockSignature(gensisBlockSignature: string) {
        const problematicNodeCollection = this.__problematicNodeMap.get(gensisBlockSignature)
        const data = problematicNodeCollection || { cpu: new Set(), disk: new Set(), memory: new Set(), behindHeight: new Set() }
        const result = {
            cpu: [...data.cpu],
            disk: [...data.disk],
            memory: [...data.memory],
            behindHeight: [...data.behindHeight],
        }
        return { result, nodeStatus: this.__nodeStatusInfo.get(gensisBlockSignature) || new Map() }
    }

    /**
     * 获取问题节点数量
     * @param gensisBlockSignature
     */
    getProblemticNodeCountByGensisBlockSignature(gensisBlockSignature: string) {
        const result = {
            cpu: 0,
            disk: 0,
            memory: 0,
            behindHeight: 0,
        }
        const problematicNodeCollection = this.__problematicNodeMap.get(gensisBlockSignature)
        if (problematicNodeCollection) {
            for (let type in problematicNodeCollection) {
                result[type as PROMBLE_TYPE] += problematicNodeCollection[type as PROMBLE_TYPE].size
            }
        }
        return result
    }

    /**
     * 添加问题节点
     * @param gensisBlockSignature
     * @param problemType
     * @param NodeShowInfo
     */
    private __addProblemticNode(gensisBlockSignature: string, problemType: PROMBLE_TYPE, NodeShowInfo: NodeShowInfo) {
        let problematicNodeCollection = this.__problematicNodeMap.get(gensisBlockSignature)
        if (!problematicNodeCollection) problematicNodeCollection = { cpu: new Set(), disk: new Set(), memory: new Set(), behindHeight: new Set() }
        problematicNodeCollection[problemType].add(NodeShowInfo)
        this.__problematicNodeMap.set(gensisBlockSignature, problematicNodeCollection)
    }

    private __noticeConfig = configHelper.baseConfig.notice

    start() {
        const { cpu, disk, memory, behindHeight } = this.__noticeConfig.nodeMonitor
        const { larkEnable, emailEnable } = this.__noticeConfig
        //以下两种情况甚至不需要开启定时器
        if (cpu === 0 && disk === 0 && memory === 0 && behindHeight === 0) return
        if (!larkEnable && !emailEnable) return
        this.__check()
    }

    private async __getNodeList() {
        this.__nodeList = await this.__nodeDB.model.find({}).lean()
    }

    /**
     * 发送通知消息
     * @param gensisBlockSignature
     * @param text
     */
    private async __sendNotice(gensisBlockSignature: string, nodeId: string, text: string) {
        const emails = []
        const now = Date.now()
        //该死的_id是object,需要转为string
        nodeId = nodeId.toString()
        if (!this.__cdMap.get(nodeId) || this.__cdMap.get(nodeId)! <= now) {
            //没有冷却,或者冷却时间已到,则填充目标邮箱
            const users = await this.__userDB.model
                .find({ $or: [{ bindingGensisBlockSignatures: gensisBlockSignature }, { role: ROLE.SUPER_ADMIN }] }, { _id: 0, email: 1, name: 1 })
                .lean()
            for (const user of users) {
                emails.push(user.email)
            }
            this.__cdMap.set(nodeId, now + this.__noticeConfig.nodeMonitor.noticeCycle * 60 * 60 * 1000)
        }
        this.__logOpHelper.commonNotice(text, emails)
    }

    /**
     * 检查硬件使用率
     */
    private async __checkSystemUsage() {
        const { cpu, disk, memory } = this.__noticeConfig.nodeMonitor
        if (cpu === 0 && disk === 0 && memory === 0) return
        for (const node of this.__nodeList) {
            const { hostname, port, password, gensisBlockSignature, name, _id } = node
            this.__nodeManageApi
                .getSystemUsage(hostname, port, password, gensisBlockSignature)
                .then(async ({ result, originData }) => {
                    let nodeStatusArr = this.__nodeStatusInfo.get(gensisBlockSignature)
                    if (!nodeStatusArr) nodeStatusArr = []
                    nodeStatusArr.push(Object.assign(originData, { nodeId: _id }))
                    this.__nodeStatusInfo.set(gensisBlockSignature, nodeStatusArr)
                    let msg = `节点 hostname:${hostname} `
                    if (name) msg += `name:${name}`
                    let isMail = false
                    if (cpu && result.cpuUsage > cpu) {
                        isMail = true
                        this.__addProblemticNode(gensisBlockSignature, PROMBLE_TYPE.CPU, { hostname, _id, name })
                        msg += `cpu使用率大于${cpu}%,`
                    }
                    if (disk && result.diskUsage > disk) {
                        isMail = true
                        this.__addProblemticNode(gensisBlockSignature, PROMBLE_TYPE.DISK, { hostname, _id, name })
                        msg += `磁盘使用率大于${disk}%,`
                    }
                    if (memory && result.memUsage > memory) {
                        isMail = true
                        this.__addProblemticNode(gensisBlockSignature, PROMBLE_TYPE.MEMORY, { hostname, _id, name })
                        msg += `内存使用率大于${memory}%,`
                    }
                    if (isMail) {
                        msg += '望知悉!'
                        this.__sendNotice(gensisBlockSignature, _id, msg)
                    }
                })
                .catch((e) => {
                    logger.error(e)
                })
        }
    }

    /**
     * 获取并记录节点高度
     * @param hostname
     * @param port
     * @param password
     * @param gensisBlockSignature
     * @param nodeId
     * @param name
     */
    private async __getNodeHeightPro(hostname: string, port: number, password: string, gensisBlockSignature: string, nodeId: string, name?: string) {
        let result
        try {
            result = await this.__nodeManageApi.getHeight(hostname, port, password, gensisBlockSignature)
            //变更最高高度
            const chainMaxHeight = this.__maxHeightMap.get(gensisBlockSignature)
            if (!chainMaxHeight || result > chainMaxHeight) this.__maxHeightMap.set(gensisBlockSignature, result)
        } catch (e) {
            logger.error(e)
        } finally {
            if (result) this.__nodeHeightMap.set(nodeId, { height: result, name, hostname, gensisBlockSignature })
        }
    }

    /**
     * 检查高度落后
     */
    private async __checkHeight() {
        const { behindHeight } = this.__noticeConfig.nodeMonitor
        if (behindHeight === 0) return
        this.__nodeHeightMap.clear()
        this.__maxHeightMap.clear()
        const promiseArr = []
        for (const node of this.__nodeList) {
            const { hostname, port, password, gensisBlockSignature, name, _id } = node
            promiseArr.push(this.__getNodeHeightPro.bind(this)(hostname, port, password, gensisBlockSignature, _id, name))
        }
        await Promise.all(promiseArr)
        this.__nodeHeightMap.forEach((value, key) => {
            const chainMaxHeight = this.__maxHeightMap.get(value.gensisBlockSignature) as number
            if (value.height <= chainMaxHeight - this.__noticeConfig.nodeMonitor.behindHeight) {
                const { gensisBlockSignature, name, hostname } = value
                this.__addProblemticNode(gensisBlockSignature, PROMBLE_TYPE.BEHIND_HEIGHT, { name, _id: key, hostname })
                const msg = `节点hostname:${hostname} ${name ? `name:${name} ` : ' '}高度${value.height},落后高度最大高度 ${chainMaxHeight} `
                this.__sendNotice(gensisBlockSignature, key, msg)
            }
        })
    }

    private async __check() {
        try {
            //重新获取node列表
            await this.__getNodeList()
            this.__initProblematicNodeMap()
            this.__initNodeStatusInfoMap()
            //检查开始
            this.__checkSystemUsage()
            //这个检查需要等待所有节点的响应,所以等待
            await this.__checkHeight()
            setTimeout(this.__check.bind(this), this.__checkInterval)
        } catch (e) {
            //定时任务暂定不再启动
            logger.error(e)
        }
    }
}
