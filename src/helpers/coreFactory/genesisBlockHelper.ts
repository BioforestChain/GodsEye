import { BFChainGenesisInfo } from "@bfchain/coretools-obtain-genesis-info";

export class GenesisBlockHelper {
    private _bfchainGenesisInfo: BFChainGenesisInfo;

    constructor(private configOptions: BFChainCoreTools.ConfigOptions) {
        this._bfchainGenesisInfo = new BFChainGenesisInfo(this.configOptions);
    }
    _genesisBlock: BFChainCore.BlockJSON<BFChainCore.GenesisBlockRemarkJSON> | undefined;
    get genesisBlockJson() {
        if (!this._genesisBlock) {
            const { genesisBlock } = this._bfchainGenesisInfo.getGenesisInfo();
            return (this._genesisBlock = genesisBlock);
        } else {
            return this._genesisBlock;
        }
    }

    get licenseJson() {
        const { license } = this._bfchainGenesisInfo.getGenesisInfo();
        return license;
    }
}
