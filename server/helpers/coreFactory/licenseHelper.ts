import { ChainLicense } from '@bfchain/license'

class LicenseHelper {
    /**
     * 校验license文件
     * @param licenseJson 
     * @param keypairHelper 
     */
    verify(licenseJson: any, keypairHelper: BFChainCore.KeypairHelperInterface) {
        const chainLicense = new ChainLicense(licenseJson, keypairHelper)
        if (!chainLicense.verified) throw 'the license verify fail'
    }
    
    /**
     * 检查license和genesisBlock是否匹配
     * @param licenseJson 
     * @param genesisBlockJson 
     */
    isMatch(licenseJson: any, genesisBlockJson: any) {
        let different: string | undefined
        // if (licenseJson.publicKey !== genesisBlockJson.publickey) different = 'publicKey'
        if (licenseJson.genesisBlockHash !== genesisBlockJson.signature) different = 'signature'
        if (licenseJson.genesisBlockMagic !== genesisBlockJson.magic) different = 'magic'
        if (different) throw `${different}: license and genesisBlock not match`
    }
}
export const licenseHelper = new LicenseHelper()
