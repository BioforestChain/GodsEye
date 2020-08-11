export abstract class HashBase {
  /**
   * 数据缓存区
   */
  protected _bufferAB = new ArrayBuffer(this._bufferSize);
  /**
   * 数据输入区
   */
  protected _block = new DataView(this._bufferAB, 0, this._blockSize);
  protected _blockU8 = new Uint8Array(this._bufferAB, 0, this._blockSize);
  protected _blockI32 = new Int32Array(
    this._bufferAB,
    0,
    this._blockSize / Int32Array.BYTES_PER_ELEMENT,
  );
  protected _blockOffset = 0;
  protected _bufferLength = 0;
  protected _length = new Int32Array(4);
  private _finalized = false;
  constructor(protected _blockSize: number, private _bufferSize = _blockSize) {}

  protected abstract _update(): void;

  update(buffer: Uint8Array) {
    if (this._finalized) throw new Error("Digest already called");

    // consume data
    const bu8 = this._blockU8;
    let offset = 0;
    this._bufferLength += buffer.length;
    while (this._blockOffset + buffer.length - offset >= this._blockSize) {
      const len = this._blockSize - this._blockOffset;
      bu8.set(buffer.subarray(offset, offset + len), this._blockOffset);
      offset += len;

      this._update();
      this._blockOffset = 0;
    }
    if (offset < buffer.length) {
      bu8.set(buffer.subarray(offset, buffer.length), this._blockOffset);
      this._blockOffset += buffer.length - offset;
    }

    // update length
    for (let j = 0, carry = buffer.length * 8; carry > 0; ++j) {
      this._length[j] += carry;
      carry = (this._length[j] / 0x0100000000) | 0;
      if (carry > 0) this._length[j] -= 0x0100000000 * carry;
    }

    return this;
  }

  digest() {
    if (this._finalized) throw new Error("Digest already called");
    this._finalized = true;

    // // reset state
    // this._block.fill(0);
    // this._blockOffset = 0;
    // for (var i = 0; i < 4; ++i) this._length[i] = 0;

    const digest = this._digest();

    return digest;
  }

  protected abstract _digest(): ArrayBuffer;

  protected _fillBlock(value: number, offset = 0, end = this._block.byteLength) {
    new Uint8Array(this._bufferAB, this._block.byteOffset + offset, end - offset).fill(value);
  }
}
