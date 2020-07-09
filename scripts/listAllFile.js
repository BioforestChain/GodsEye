const fs = require("fs");
const path = require("path");

const sp = process.env.sp || "server";

const js = process.env.js === "true" ? true : false;

const rootPath = path.resolve(__dirname, `../${sp}`);

const tsconfigPath = `${rootPath}/tsconfig.json`;

let allFileName = [];

function getAllFile(targetPath) {
    if (!fs.existsSync(targetPath)) {
        return;
    }
    let files = fs.readdirSync(targetPath);

    files.forEach(function(file, index) {
        let curPath = targetPath + "/" + file;
        if (fs.statSync(curPath).isDirectory()) {
            // 递归获取文件夹
            return getAllFile(curPath);
        }

        const condition = js ? file.endsWith(".ts") || file.endsWith(".js") : file.endsWith(".ts");

        if (condition) {
            allFileName[allFileName.length] = curPath;
        }
    });
}

getAllFile(rootPath);

const index = allFileName[0].indexOf("/") + 1;

const result = allFileName.map(fileName => fileName.substr(index));

const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath).toString());

tsconfig.files = result;

fs.writeFileSync(tsconfigPath, JSON.stringify(tsconfig, null, 4));
