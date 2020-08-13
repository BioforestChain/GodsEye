import { BFChainCoreFactory, ConfigHelper, BFChainCore } from '@bfchain/core'
import { NodeJsCryptoHelper, NodeJsKeypairHelper, Ed2curveHelper } from '@bfchain/coretools-generate-genesis-block'
import { GenesisBlockHelper } from './genesisBlockHelper'
import { configHelper } from '../config/configHelper'
class CoreHelper {
    // private _genesisBlockHelper: GenesisBlockHelper;
    constructor() {
        // this._genesisBlockHelper = new GenesisBlockHelper({
        //     // bnidType: configHelper.BNIDTYPE,
        //     chainName: "bfchain",
        //     chainAssetType: "bft",
        //     blockPerRound: 57,
        //     forgeInterval: 128,
        // });
    }

    /**
     * 获取创世块
     *
     */
    // getGenesisBlock() {
    //     return this._genesisBlockHelper.genesisBlockJson;
    // }

    // get bfchainCore() {
    //     return this.getBfchainCore()
    // }

    /**
     * 获取 configHelper
     *
     * @param genesisBlock
     * @param netType
     */
    getConfigHelper(genesisBlock: BFChainCore.BlockJSON<BFChainCore.GenesisBlockRemarkJSON> /*  = this.getGenesisBlock() */) {
        if (!genesisBlock) {
            throw new Error(`Failed to get genesis block`)
        }
        return new ConfigHelper(genesisBlock)
    }

    cacheMap = new Map<string, BFChainCore>()
    /**
     * 获取 core 包对象
     *
     */
    getBfchainCore(genesisBlock: BFChainCore.BlockJSON<BFChainCore.GenesisBlockRemarkJSON> /*  = this.getGenesisBlock() */) {
        const signature = genesisBlock && genesisBlock.signature
        if (signature) {
            const core = this.cacheMap.get(signature)
            if (core) {
                return core
            } else {
                const _core = BFChainCoreFactory({
                    config: this.getConfigHelper(genesisBlock),
                    Buffer: Buffer as any,
                    cryptoHelper: NodeJsCryptoHelper,
                    keypairHelper: NodeJsKeypairHelper,
                    ed2curveHelper: Ed2curveHelper,
                })
                this.cacheMap.set(signature, _core)
                return _core
            }
        } else {
            return BFChainCoreFactory({
                config: this.getConfigHelper(genesisBlock),
                Buffer: Buffer as any,
                cryptoHelper: NodeJsCryptoHelper,
                keypairHelper: NodeJsKeypairHelper,
                ed2curveHelper: Ed2curveHelper,
            })
        }
    }
}
export const coreHelper = new CoreHelper()
