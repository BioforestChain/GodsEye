import { Injectable, PromiseOut } from "@bfchain/util";
import { NodeManageApi } from "../remote/nodeManageApi";
import { NodeDB } from "../../db/nodeDB";
import { NodeProfitDB } from "../../db/nodeProfitDB";
import { NodeTotalProfitDB } from "../../db/nodeTotalProfitDB";
import * as schedule from "node-schedule";
import { TASK_TYPE, CHAIN_API_PATH, SYSTEMVERIFYTYPE, TASK_STATUS } from "../../common";
import { GensisBlockInfoDB } from "../../db/gensisBlockInfoDB";
import { coreHelper } from "../coreFactory";
import { logger } from "../../logger";

@Injectable({ singleton: true })
export class NodeProfitTaskManager {
    constructor(
        private __nodeManageApi: NodeManageApi,
        private __gensisBlockInfoDB: GensisBlockInfoDB,
        private __nodeDB: NodeDB,
        private __nodeProfitDB: NodeProfitDB,
        private __nodeTotalProfitDB: NodeTotalProfitDB
    ) {}
    async init() {
        await this.start();
        //定时访问收益数据
        schedule.scheduleJob({ hour: 1, minute: 0 }, () => {
            this.start();
        });
        this.__nodeManageApi.on("nodeRequest", () => {
            this.start();
        });
    }

    private __promiseOut: PromiseOut | undefined;

    /**
     * 开始定时任务
     */
    async start() {
        if (this.__promiseOut) await this.__promiseOut.promise;
        this.__promiseOut = new PromiseOut();
        try {
            const nodeInfos = await this.__nodeDB.model.find({}, { _id: 0, hostname: 1, port: 1, password: 1, gensisBlockSignature: 1 }).lean();
            for (const nodeInfo of nodeInfos) {
                let profitTotal = BigInt(0);
                const { hostname, gensisBlockSignature } = nodeInfo;
                //提取前两天记录
                let cutDayCount = 1;
                while (cutDayCount <= 2) {
                    let profit = "";
                    const thisDate = await this.getCutDate(cutDayCount); //获取前几天
                    //判断是否有收益记录
                    let profitsNum = await this.__nodeProfitDB.model.findOne({ hostname, gensisBlockSignature, profitTime: thisDate }).lean();
                    //前两天是否分别有记录
                    if (!profitsNum) {
                        const result = await this.getForgingReward(cutDayCount, nodeInfo);
                        //当有记录添加总收益，无记录和超过1天情况下收益为0
                        if (result && result.success && result.data) {
                            profit = await this.getTotal(result.data);
                        } else if (cutDayCount >= 2) {
                            profit = "0";
                        }
                        if (profit !== "") {
                            profitTotal += BigInt(profit);
                            await this.addProfits(hostname, profit, thisDate, gensisBlockSignature);
                        }
                    } else {
                        break;
                    }
                    cutDayCount++;
                }
                //删除超过6个月收益记录
                const deleteDate = await this.getCutMonth(6);
                await this.__nodeProfitDB.model.deleteMany({ profitTime: { $lt: deleteDate } });

                //结算总收益
                const totalProfitsInfo = await this.__nodeTotalProfitDB.model.findOne({ gensisBlockSignature }, { _id: 0 }).lean();
                if (profitTotal.toString() !== "0" || !totalProfitsInfo) {
                    //如果收益有变化,或者不存在收益数据
                    if (totalProfitsInfo) profitTotal = BigInt(totalProfitsInfo.profit) + BigInt(profitTotal);
                    await this.__nodeTotalProfitDB.model.updateOne({ gensisBlockSignature }, { $set: { profit: profitTotal.toString() } }, { upsert: true });
                }
            }
            this.__promiseOut.resolve(null);
        } catch (e) {
            this.__promiseOut.reject(e);
        }
    }
    /**
     * 添加收益记录
     * @param _id  节点id
     * @param profit  收益
     */
    async addProfits(hostname: string, profit: string, profitTime: Date, gensisBlockSignature: string) {
        const nodeProfitInsertInfo = new this.__nodeProfitDB.model({ hostname, profit, profitTime, gensisBlockSignature });
        try {
            const result = await nodeProfitInsertInfo.save();
            return result;
        } catch (e) {
            return false;
        }
    }
    /**
     * 根据日期获取节点接口收益数据
     * @param cutDayCount  需要减少天数
     * @param nodeInfo  节点信息
     */
    async getForgingReward(cutDayCount: number, nodeInfo: { hostname: string; port: number; password: string; gensisBlockSignature: string }) {
        //获取节点接口收益数据
        try {
            const thisTimeStamp = await this.getCutDateStamp(cutDayCount); //获取前几天时间戳
            const genesisBlock = await this.__gensisBlockInfoDB.getGensisBlockBySignature(nodeInfo.gensisBlockSignature);
            const bfchainCore = coreHelper.getBfchainCore(genesisBlock as any);
            const startTime = bfchainCore.time.getTimestamp(thisTimeStamp.startTime);
            const endTime = bfchainCore.time.getTimestamp(thisTimeStamp.endTime) - bfchainCore.config.forgeInterval + 1;
            let res = await this.__nodeManageApi.request(
                nodeInfo.hostname,
                nodeInfo.port,
                {
                    verifyType: SYSTEMVERIFYTYPE.SYSTEM_OWNER,
                    verifyKey: nodeInfo.password,
                    startTime: startTime,
                    endTime: endTime,
                },
                CHAIN_API_PATH.GET_FORGING_REWARDS_BY_TIMESTAMP,
                nodeInfo.gensisBlockSignature
            );
            return res;
        } catch (e) {
            logger.error("getForgingReward:", e.message || e);
            return false;
        }
    }
    /**
     * 减少天数计算时间
     * @param cutDayCount  需要减少天数
     */
    async getCutDate(cutDayCount: number) {
        const now = new Date();
        now.setDate(now.getDate() - cutDayCount);
        let y = now.getFullYear();
        let m = now.getMonth() + 1;
        let d = now.getDate();
        let newDate = new Date(y + "-" + m + "-" + d + " 00:00:00");
        return newDate;
    }
    /**
     * 减少月数计算时间
     * @param cutMonthCount  需要减少月数
     */
    async getCutMonth(cutMonthCount: number) {
        const now = new Date();
        now.setMonth(now.getMonth() - cutMonthCount);
        let y = now.getFullYear();
        let m = now.getMonth() + 1;
        let d = now.getDate();
        let newDate = new Date(y + "-" + m + "-" + d + " 00:00:00");
        return newDate;
    }
    /**
     * 减少天数计算时间戳
     * @param cutDayCount  需要减少天数
     */
    async getCutDateStamp(cutDayCount: number) {
        let newDate = await this.getCutDate(cutDayCount);
        let startTime = newDate.getTime();
        let endTime = newDate.getTime() + (24 * 60 * 60 * 1000 - 1);
        return { startTime, endTime };
    }
    /**
     * 计算总和
     * @param arr 收益数组
     */
    async getTotal(arr: string[]) {
        let total = BigInt(0);
        for (var i in arr) {
            total += BigInt(arr[i]);
        }
        return total.toString();
    }
}
