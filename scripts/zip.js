// @ts-check
const os = require('node:os')
const { MyZip } = require('@wmcashe/zip')

const platform = os.platform()

;(async () => {
  try {
    const myZip = new MyZip()
    const suffix = platform === 'win32' ? '.exe' : ''
    const filePaths = [`godeyes${suffix}` /* "conf" */]
    await myZip.zipFiles(filePaths, 'godeyes.zip', true)
    console.log(`zip success`)
  } catch (e) {
    console.log(e)
  }
})()

// const fs = require("node:fs");
// const os = require("node:os");
// const archiver = require("archiver");

// const platform = os.platform();
// const rootPath = process.cwd();

// function doZip(filePaths) {
//     return new Promise((resolve, reject) => {
//         const output = fs.createWriteStream(rootPath + "/bfchain.zip");
//         const archive = archiver("zip", {
//             zlib: { level: 9 },
//         });

//         output.on("close", () => {
//             console.log(`total bytes ${archive.pointer()}`);
//             console.log(`archiver has been finalized and the out put file descriptor has close`);
//             return resolve();
//         });

//         output.on("end", () => {
//             console.log("data has been drained");
//         });

//         archive.on("warning", (err) => {
//             if (err.code === "ENOENT") {
//             } else {
//                 return reject(err);
//             }
//         });

//         archive.on("error", (err) => {
//             return reject(err);
//         });

//         archive.pipe(output);

//         for (const filePath of filePaths) {
//             const file = rootPath + "/" + filePath;
//             if (!fs.existsSync(file)) {
//                 return reject(new Error(`file ${file} not exist`));
//             }

//             console.log(`zip ${file}`);
//             if (fs.statSync(file).isDirectory()) {
//                 archive.directory(file, filePath);
//             } else {
//                 archive.append(fs.createReadStream(file), { name: filePath });
//             }
//         }

//         archive.finalize();
//     });
// }

// (async () => {
//     try {
//         const suffix = platform === "win32" ? ".exe" : "";
//         const filePaths = [`load-balance/load-balancer${suffix}`, `bcf${suffix}` /* "conf" */];
//         await doZip(filePaths);
//         console.log(`zip success`);
//     } catch (e) {
//         console.log(e);
//     }
// })();
