import { RIPEMD160 } from "../browser-crypto-base";
import { toBuffer, digestResult } from "./bufferHelper";

export class BufferRipemd160 extends RIPEMD160 implements BFChainUtil.Hash {
  update(data: BFChainUtil.BinaryLike): this;
  update(data: string, input_encoding: BFChainUtil.Utf8AsciiLatin1Encoding): this;
  update(data: BFChainUtil.BinaryLike, input_encoding?: BFChainUtil.Utf8AsciiLatin1Encoding) {
    super.update(toBuffer(data, input_encoding));
    return this;
  }
  digest(): BFChainUtil.Buffer;
  digest(encoding: BFChainUtil.HexBase64Latin1Encoding): string;
  digest(encoding?: BFChainUtil.HexBase64Latin1Encoding): any {
    return digestResult(super.digest(), encoding);
  }
}
