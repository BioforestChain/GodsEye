//#region base58

// import { base58 } from "@bfchain/core-util-base58";

const DEFAULT_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export class Base58 {
  private readonly BASE = this.ALPHABET.length;
  private readonly ALPHABET_MAP: { [key: string]: number | undefined } = {};
  private readonly LEADER = this.ALPHABET.charAt(0);
  constructor(private readonly ALPHABET = DEFAULT_ALPHABET) {
    // pre-compute lookup table
    for (let z = 0; z < ALPHABET.length; z++) {
      const x = ALPHABET.charAt(z);

      if (this.ALPHABET_MAP[x] !== undefined) throw new TypeError(x + " is ambiguous");
      this.ALPHABET_MAP[x] = z;
    }
  }

  encode(source: Uint8Array) {
    if (source.length === 0) return "";

    const digits = [0];
    for (let i = 0; i < source.length; ++i) {
      let carry = source[i];
      for (let j = 0; j < digits.length; ++j) {
        carry += digits[j] << 8;
        digits[j] = carry % this.BASE;
        carry = (carry / this.BASE) | 0;
      }

      while (carry > 0) {
        digits.push(carry % this.BASE);
        carry = (carry / this.BASE) | 0;
      }
    }

    let string = "";

    // deal with leading zeros
    for (let k = 0; source[k] === 0 && k < source.length - 1; ++k) string += this.ALPHABET[0];
    // convert digits to a string
    for (let q = digits.length - 1; q >= 0; --q) string += this.ALPHABET[digits[q]];

    return string;
  }

  decodeUnsafe(string: string) {
    if (string.length === 0) return new Uint8Array();

    const bytes = [0];
    for (let i = 0; i < string.length; i++) {
      let value = this.ALPHABET_MAP[string[i]];
      if (value === undefined) return;

      let carry = value;
      for (let j = 0; j < bytes.length; ++j) {
        carry += bytes[j] * this.BASE;
        bytes[j] = carry & 0xff;
        carry >>= 8;
      }

      while (carry > 0) {
        bytes.push(carry & 0xff);
        carry >>= 8;
      }
    }

    // deal with leading zeros
    for (let k = 0; string[k] === this.LEADER && k < string.length - 1; ++k) {
      bytes.push(0);
    }

    return new Uint8Array(bytes).reverse();
  }

  decode(string: string) {
    const buffer = this.decodeUnsafe(string);
    if (buffer) return buffer;

    throw new Error("Non-base" + this.BASE + " character");
  }
}

export const base58 = new Base58();

//#endregion


// const argv = process.argv.slice();
// const address = argv.pop();
// const baseCode = argv.pop();

// const sha = createHash("sha256").update(address + baseCode).digest();
// console.log(base58.encode(sha).slice(0, 6));
