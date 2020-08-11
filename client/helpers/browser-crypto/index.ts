export { BBuffer as Buffer } from "@bfchain/util-buffer";
export * from "./BufferMd5";
export * from "./BufferRipemd160";
export * from "./browserCryptoHelper";

// const md5 = new BufferMd5();
// const ripemd160 = new BufferRipemd160();

// const data = new Uint8Array(Array.from({ length: 10000 }, (_, i) => i % 256));
// ripemd160.update(data);
// ripemd160.update(data);
// console.log(Buffer.from(ripemd160.digest()).toString("hex"));
// import crypto from "crypto";
// console.log(
//   crypto
//     .createHash("ripemd160")
//     .update(data)
//     .update(data)
//     .digest("hex"),
// );

// const TIMES = 10000;
// console.time('buffer-ripemd160')
// for (let i = 0; i < TIMES; i++) {
//   const ripemd160 = new BufferMd5();
//   ripemd160.update(data);
//   ripemd160.digest();
// }
// console.timeEnd('buffer-ripemd160')

// console.time('nodejs-ripemd160')
// for (let i = 0; i < TIMES; i++) {
//   crypto
//     .createHash("ripemd160")
//     .update(data)
//     .update(data)
//     .digest();
// }
// console.timeEnd('nodejs-ripemd160')
// setTimeout(()=>{
//   console.log("11")
// },1e6)
