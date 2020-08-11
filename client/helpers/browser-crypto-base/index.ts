export * from "./hash-base";
export * from "./md5";
export * from "./ripemd160";
export * from "./sha256";

// import { MD5 } from "./md5";
// import { RIPEMD160 } from "./ripemd160";
// import { SHA256 } from "./sha256";
// import crypto from "crypto";
// const md5 = new MD5();
// const ripemd160 = new RIPEMD160();

// for (let i = 0; i < 10000; i++) {
//   const sha256 = new SHA256();
//   const data = new Uint8Array(Array.from({ length: i }, (_, i) => i % 256));
//   sha256.update(data);
//   const jsres = Buffer.from(sha256.digest());
//   const nores = crypto
//     .createHash("sha256")
//     .update(data)
//     .digest();
//   console.assert(jsres.toString("hex") == nores.toString("hex"));
// }
// console.log('test passed!')

// const TIMES = 10000;
// console.time("js-ripemd160");
// for (let i = 0; i < TIMES; i++) {
//   const ripemd160 = new MD5();
//   ripemd160.update(data);
//   Buffer.from(ripemd160.digest());
// }
// console.timeEnd("js-ripemd160");
// setTimeout(() => {
//   console.log("11");
// }, 1e6);
