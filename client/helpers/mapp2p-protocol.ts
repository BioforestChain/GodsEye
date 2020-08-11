import { BBuffer as Buffer } from "@bfchain/util-buffer";
import { browserCryptoHelper } from '@helpers/browser-crypto'

export class Mapp2pProtocolHelper {
  textDecoder = new TextDecoder();
  //#region 基本辅助算法
  private _crt_key_cache = new Map<string, CryptoKey>();
  async getCryptoKey(password: string) {
    let key = this._crt_key_cache.get(password);
    if (!key) {
      if (this._crt_key_cache.size) {
        // 保持只缓存最后一个
        this._crt_key_cache.clear();
      }
      key = await crypto.subtle.importKey(
        "raw",
        await crypto.subtle.digest("SHA-256", this.textEncoder.encode(password)),
        { name: "AES-CTR", length: 256 },
        false,
        ["encrypt", "decrypt"],
      );
      this._crt_key_cache.set(password, key);
    }
    return key;
  }
  /**UTF-8文本编码器 */
  textEncoder = new TextEncoder();
  public readonly VERSION = new Uint8Array([0x01]);
  /**对文本进行加密 */
  async encrypt(password: string, encrypt_text: any) {
    // https://github.com/diafygi/webcrypto-examples#aes-ctr---importkey
    const key = await this.getCryptoKey(password);

    const version = this.VERSION;
    const counter = crypto.getRandomValues(new Uint8Array(16));
    const encryptText = new Uint8Array(
      await crypto.subtle.encrypt(
        { name: "AES-CTR", counter, length: 128 },
        key,
        typeof encrypt_text === "string" ? this.textEncoder.encode(encrypt_text) : encrypt_text,
      ),
    );
    const res = new Uint8Array(version.length + counter.length + encryptText.length);
    res.set(version, 0);
    res.set(counter, version.length);
    res.set(encryptText, version.length + counter.length);
    return res;
  }
  /**对文本进行解密 */
  async decrypt(password: string, decrypt_content: any) {
    const key = await this.getCryptoKey(password);
    const encrypt_arraybuffer =
      typeof decrypt_content === "string"
        ? this.base64ToArrayBuffer(decrypt_content)
        : decrypt_content instanceof ArrayBuffer
        ? decrypt_content
        : decrypt_content.buffer;
    const encrypt_buffer = new Uint8Array(encrypt_arraybuffer);
    const version = this.VERSION;
    for (let i = 0; i < version.length; i++) {
      if (encrypt_buffer[i] !== version[i]) {
        throw new Error("protocol error");
      }
    }
    const counter = encrypt_buffer.slice(version.length, version.length + 16);
    const text_buffer = encrypt_buffer.slice(version.length + 16);
    const text = await crypto.subtle.decrypt({ name: "AES-CTR", counter, length: 128 }, key, text_buffer);
    return text;
  }
  async aes256Encrypt(data: string, key: string, version: number = 1) {
    return data
  }
  async aes256Decrypt(decrypt_content: string, key: string) {
    return decrypt_content
  }


  /*async aes256Encrypt(data: string, key: string, version: number = 1) {
    if (!data) return "";
    switch (version) {
      case 1:
        const dataBuffer = Buffer.from(data);
        const iv = crypto.getRandomValues(new Uint8Array(16));
        // const cryptoKey = await crypto.subtle.importKey(
        //   "raw",
        //   await crypto.subtle.digest("SHA-256", this.textEncoder.encode(key)),
        //   { name: "AES-CTR", length: 256 },
        //   true,
        //   ["encrypt", "decrypt"],
        // );
        const cryptoKey = crypto.subtle.generateKey(key, true, ["encrypt", "decrypt"])
        const text = await crypto.subtle.encrypt({ name: 'AES-CTR', iv, length: 256 }, cryptoKey, this.textEncoder.encode(data))
        const res = Buffer.concat([new Uint8Array([1]), iv, new Uint8Array(text)]).toString("base64");
        debugger
        return res
      default:
        return "";
    }
  }
  async aes256Decrypt(decrypt_content: string, key: string) {
    if (!decrypt_content) return "";
    const cryptoKey = await this.getCryptoKey(key)
    const encrypt_arraybuffer = this.base64ToArrayBuffer(decrypt_content)
    const encrypt_buffer = new Uint8Array(encrypt_arraybuffer);
    const counter = crypto.getRandomValues(new Uint8Array(16));
    const text = await crypto.subtle.decrypt({ name: "AES-CTR", counter, length: 256 }, cryptoKey, encrypt_arraybuffer);
    return text;
  }*/



  /**Uint8Array 转 base64 */
  Uint8ArrayToBase64(buffer: Uint8Array) {
    return Buffer.from(buffer).toString("base64");
  }
  /**ArrayBuffer 转 base64 */
  ArrayBufferToBase64(buffer: ArrayBuffer) {
    var binary = "";
    var bytes = new Uint8Array(buffer);
    var len = bytes.byteLength;
    for (var i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }
  /**base64 转 ArrayBuffer */
  base64ToArrayBuffer(base64: string) {
    var binary_string = atob(base64);
    var len = binary_string.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) {
      bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes;
  }
}

export const mapp2pProtocolHelper = new Mapp2pProtocolHelper();
