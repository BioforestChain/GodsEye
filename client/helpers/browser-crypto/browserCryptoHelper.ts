import { BufferMd5 } from "./BufferMd5";
import { BufferRipemd160 } from "./BufferRipemd160";
import { encodeLatin1ToBinary, encodeUTF8ToBinary, BBuffer as Buffer } from "@bfchain/util";

class BrowserSha256Crypto implements BFChainCore.CryptoAsyncHash {
  private _chunkList: Uint8Array[] = [];
  private _totalByteLength = 0;
  update(data: BFChainUtil.BinaryLike): this;
  update(data: string, input_encoding: BFChainUtil.Utf8AsciiLatin1Encoding): this;
  update(data: BFChainUtil.BinaryLike, input_encoding?: BFChainUtil.Utf8AsciiLatin1Encoding): any {
    let chunk: Uint8Array;
    if (typeof data === "string") {
      if (input_encoding === "ascii" || input_encoding === "latin1") {
        chunk = encodeLatin1ToBinary(data);
      } else {
        chunk = encodeUTF8ToBinary(data);
      }
    } else {
      if (data instanceof Uint8Array) {
        chunk = data;
      } else {
        chunk = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
      }
    }
    this._totalByteLength += chunk.byteLength;
    this._chunkList.push(chunk);
    return this;
  }
  digest(): BFChainUtil.PromiseMaybe<Buffer>;
  digest(encoding: BFChainUtil.HexBase64Latin1Encoding): BFChainUtil.PromiseMaybe<string>;
  async digest(encoding?: BFChainUtil.HexBase64Latin1Encoding): Promise<any> {
    const data = new Uint8Array(this._totalByteLength);
    let offset = 0;
    for (const chunk of this._chunkList) {
      data.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const buffer = await crypto.subtle
      .digest("SHA-256", data)
      .then((arrayBuffer) => Buffer.from(arrayBuffer));
    if (encoding) {
      return buffer.toString(encoding);
    }
    return buffer;
  }
}

export class BrowserCryptoHelper implements BFChainCore.CryptoHelperInterface {
  sha256(): BFChainCore.CryptoAsyncHash;
  sha256(data: BFChainUtil.BinaryLike): BFChainUtil.PromiseMaybe<Buffer>;
  sha256(data?: any): any {
    if (data) {
      return crypto.subtle.digest("SHA-256", data).then((arrayBuffer) => Buffer.from(arrayBuffer));
    }
    return new BrowserSha256Crypto();
  }
  md5(): BFChainCore.CryptoAsyncHash;
  md5(data: BFChainUtil.BinaryLike): BFChainUtil.PromiseMaybe<Buffer>;
  md5(data?: any): any {
    const hash = new BufferMd5();
    if (data) {
      return hash.update(data).digest();
    }
    return hash;
  }
  ripemd160(): BFChainCore.CryptoAsyncHash;
  ripemd160(data: BFChainUtil.BinaryLike): BFChainUtil.PromiseMaybe<Buffer>;
  ripemd160(data?: any): any {
    const hash = new BufferRipemd160();
    if (data) {
      return hash.update(data).digest();
    }
    return hash;
  }
}
export const browserCryptoHelper = new BrowserCryptoHelper();
