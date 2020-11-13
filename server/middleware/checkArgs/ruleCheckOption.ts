
import { KoaContext,KoaNext, BFChainGodEyes } from '../../typings/types'

export class RuleCheckOption {
    constructor(
        public checkFunctionArray: Array<(arg: any, ctx: KoaContext) => Promise<void>>,
        public errCodeArray?: Array<BFChainGodEyes.RESPONSE_CODE>,
        public optional?: boolean
    ) {}
}
