import { wrapResult } from "../helpers/wrapResult";
import { STATUS_CODE } from "../helpers/common";
import { Injectable } from "@bfchain/util";
import { SetSystemConfigApi } from "../api/user/SetSystemConfigApi";
import { LogOpHelper } from "../helpers/logOpHelper";

@Injectable()
export class SetSystemConfig implements BFChainGodEyes.RouteInterface {
    constructor(
        private __setSystemConfig: SetSystemConfigApi,
        private __logOpHelper: LogOpHelper,
    ) {}

    execute = async (ctx: KoaContext) => {
        const body: BFChainGodEyes.BasicSetSystemConfigParam = ctx.request.body;
        let msg = `配置节点信息`;
        for (const param in body) {
            msg += `\n ${param}: ${(body as any)[param]}`;
        }
        // autoVoteEnable?: boolean;
        // autoVoteNumberOfcheckTrsBlock?: number;
        // receiveVoteEnable?: boolean;
        // serverMarketEnable?: boolean;
        // interceptIllegalRequestEnable?: boolean;
        // untrestedTranEnable?: boolean;
        // fileLogLimit?: number;
        // minFeePerByte?: number;
        // remark?: string;
        // tradeLimitCount?: number;
        // consoleLogLevel?: number;
        // requestLimitEnable?: boolean;
        // requestLimitCount?: number;
        // flowRequestLimitCount?: number;
        // pingTimeout?: number;
        const respData = await this.__setSystemConfig.execute(body);
        this.__logOpHelper.logOp(ctx, msg, respData);
        ctx.body = wrapResult(STATUS_CODE.OK, "", respData);
    };
}
