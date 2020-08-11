import { HashBase } from "./hash-base";
/**
 * SHA-256 constants
 */
// prettier-ignore
const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b,
    0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
    0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7,
    0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
    0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152,
    0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc,
    0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819,
    0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08,
    0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f,
    0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

export class SHA256 extends HashBase {
  /**hash state */
  private _state = new Int32Array([
    0x6a09e667,
    0xbb67ae85,
    0x3c6ef372,
    0xa54ff53a,
    0x510e527f,
    0x9b05688c,
    0x1f83d9ab,
    0x5be0cd19,
  ]);
  /**
   * temporary state
   */
  private _temp = new Int32Array(64);
  protected _bufferU8 = new Uint8Array(this._bufferAB);

  constructor() {
    super(64, 128);
  }
  protected _update(): void {
    const p = this._bufferU8; // TODO use _bufferI32
    const w = this._temp;
    const v = this._state;

    let a = v[0];
    let b = v[1];
    let c = v[2];
    let d = v[3];
    let e = v[4];
    let f = v[5];
    let g = v[6];
    let h = v[7];

    for (let i = 0; i < 16; i++) {
      const j = i * 4;
      w[i] =
        ((p[j] & 0xff) << 24) |
        ((p[j + 1] & 0xff) << 16) |
        ((p[j + 2] & 0xff) << 8) |
        (p[j + 3] & 0xff);
    }
    for (let i = 16; i < 64; i++) {
      let u = w[i - 2];
      const t1 = ((u >>> 17) | (u << (32 - 17))) ^ ((u >>> 19) | (u << (32 - 19))) ^ (u >>> 10);
      u = w[i - 15];
      const t2 = ((u >>> 7) | (u << (32 - 7))) ^ ((u >>> 18) | (u << (32 - 18))) ^ (u >>> 3);
      w[i] = ((t1 + w[i - 7]) | 0) + ((t2 + w[i - 16]) | 0);
    }
    for (let i = 0; i < 64; i++) {
      const t1 =
        ((((((e >>> 6) | (e << (32 - 6))) ^
          ((e >>> 11) | (e << (32 - 11))) ^
          ((e >>> 25) | (e << (32 - 25)))) +
          ((e & f) ^ (~e & g))) |
          0) +
          ((h + ((K[i] + w[i]) | 0)) | 0)) |
        0;
      const t2 =
        ((((a >>> 2) | (a << (32 - 2))) ^
          ((a >>> 13) | (a << (32 - 13))) ^
          ((a >>> 22) | (a << (32 - 22)))) +
          ((a & b) ^ (a & c) ^ (b & c))) |
        0;

      h = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) | 0;
    }

    v[0] += a;
    v[1] += b;
    v[2] += c;
    v[3] += d;
    v[4] += e;
    v[5] += f;
    v[6] += g;
    v[7] += h;
  }
  protected _digest(): ArrayBuffer {
    // create padding and handle blocks
    const bytesHashed = this._bufferLength;
    const left = this._blockOffset % 64;
    const padLength = bytesHashed % 64 < 56 ? 64 : 128;

    const bufferDB = new DataView(this._bufferAB);
    bufferDB.setUint8(left, 0x80);
    this._fillBlock(0, left + 1, padLength - 8);
    bufferDB.setUint32(padLength - 8, this._length[1]);
    bufferDB.setUint32(padLength - 4, this._length[0]);
    this._update();
    if (padLength === 128) {
      this._bufferU8.set(this._bufferU8.subarray(64), 0);
      this._update();
    }

    // produce result
    const v = this._state;
    const result = new DataView(new ArrayBuffer(32));
    result.setUint32(0, v[0]);
    result.setUint32(4, v[1]);
    result.setUint32(8, v[2]);
    result.setUint32(12, v[3]);
    result.setUint32(16, v[4]);
    result.setUint32(20, v[5]);
    result.setUint32(24, v[6]);
    result.setUint32(28, v[7]);
    return result.buffer;
  }
}
