// import Helper from "../core";
import { BBuffer } from "@bfchain/util-buffer";
export const Buffer = BBuffer;

export function toBuffer(data: BFChainUtil.BinaryLike, input_encoding?: any) {
  const buffer = Buffer.isBuffer(data)
    ? data
    : typeof data === "string"
    ? Buffer.from(data, input_encoding)
    : Buffer.from(data.buffer, data.byteOffset, data.byteLength);
  return buffer;
}
export function digestResult(data: ArrayBuffer, encoding?: BFChainUtil.HexBase64Latin1Encoding) {
  const digest = Buffer.from(data);
  if (encoding) {
    return digest.toString(encoding);
  }
  return digest;
}
