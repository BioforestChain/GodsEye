import sha256 from 'crypto-js/sha256'

export function guid() {
  function S4() {
    return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1)
  }

  return S4() + S4() + '-' + S4() + '-' + S4() + '-' + S4() + '-' + S4() + S4() + S4()
}

export const ipReg = /^(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])$/
export const passwordReg = /^(?=.*[a-z])(?=.*[\d])(?=.*[A-Z])[^]{6,12}$/
export const nodePasswordReg = /^(?=.*[a-z])(?=.*[\d])(?=.*[A-Z])[^]{6,200}$/
export const ipPortReg = /^(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])(:\d+$)?/
export const emailReg = /^\s*\w+(?:\.{0,1}[\w-]+)*@[A-Za-z0-9]+(?:[-.][A-Za-z0-9]+)*\.[A-Za-z0-9]+\s*$/

export function isMobile() {
  return Boolean((navigator.userAgent.match(/Android/i)
    || navigator.userAgent.match(/webOS/i)
    || navigator.userAgent.match(/iPhone/i)
    || navigator.userAgent.match(/iPad/i)
    || navigator.userAgent.match(/iPod/i)
    || navigator.userAgent.match(/BlackBerry/i)
    || navigator.userAgent.match(/Windows Phone/i)))
}

export function cryptoSha256(value) {
  return sha256(value).toString()
}

// todo: 用 core-crypto 代替 crypto-js
// import * as crypto from 'crypto'
//
// export function cryptoSystemKey(systemKey) {
//   return crypto.createHash('sha256').update(systemKey, 'utf8').digest('hex')
// }
//
// export function aes256Encrypt(data: string, key: string, version: number = 1) {
//   if (!data) return ''
//   const dataBuffer = Buffer.from(data)
//   switch (version) {
//     case 1:
//       const iv = crypto.randomBytes(16)
//       const pwd_uint8 = new Uint8Array(
//         crypto.createHash('sha256').update(key).digest().buffer,
//       )
//       const encipher = crypto.createCipheriv('AES-256-CTR', pwd_uint8, iv)
//       return Buffer.concat([new Uint8Array([1]), iv, encipher.update(dataBuffer)]).toString('base64')
//     default:
//       return ''
//   }
// }
//
// export function aes256Decrypt(encrypted: string, key: string) {
//   if (!encrypted) return ''
//   const dataBuffer = Buffer.from(encrypted, 'base64')
//   const version = dataBuffer[0]
//   switch (version) {
//     case 1:
//       const iv = dataBuffer.slice(1, 17)
//       // iv = iv || Buffer.alloc(16, 0)
//       const pwd_uint8 = new Uint8Array(
//         crypto.createHash('sha256').update(key).digest().buffer,
//       )
//       const clearEncoding = 'utf8'
//       const cipherEncoding = 'binary'
//       const decipher = crypto.createDecipheriv('AES-256-CTR', pwd_uint8, iv)
//       return (decipher.update as any)(dataBuffer.slice(17), cipherEncoding, clearEncoding)
//     default:
//       return ''
//   }
// }

// /**根据公钥生成地址(base58) */
// async getAddressFromPublicKey(publicKey, prefix = this._prefix) {
//   const address = prefix +
//     (await this.base58Helper.encode(await this.getBinaryAddressFromPublicKey(publicKey)));
//   return address;
// }
// bs58: import("@bfchain/core-util-base58").Base58;

