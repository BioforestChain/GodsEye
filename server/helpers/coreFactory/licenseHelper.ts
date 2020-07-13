import { ChainLicense } from '@bfchain/license'

class LicenseHelper {
    verify(licenseJson: any, keypairHelper: BFChainCore.KeypairHelperInterface) {
        const chainLicense = new ChainLicense(licenseJson, keypairHelper)
        if (!chainLicense.verified) throw 'the license verify fail'
    }
    isMatch(licenseJson: any, genesisBlockJson: any) {
        let different: string | undefined
        // if (licenseJson.publicKey !== genesisBlockJson.publickey) different = 'publicKey'
        if (licenseJson.genesisBlockHash !== genesisBlockJson.signature) different = 'signature'
        if (licenseJson.genesisBlockMagic !== genesisBlockJson.magic) different = 'magic'
        if (different) throw `${different}: license and genesisBlock not match`
    }
}
export const licenseHelper = new LicenseHelper()
