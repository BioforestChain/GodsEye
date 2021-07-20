//@ts-check
const path = require("path");
const fs = require("fs");
const BFCHAIN_MODULE_DIR = path.join(__dirname, "../node_modules/@bfchain");

for (const projectName of fs.readdirSync(BFCHAIN_MODULE_DIR)) {
  const projectBuildDir = path.join(BFCHAIN_MODULE_DIR, projectName, "build/cjs");
  if (fs.existsSync(projectBuildDir)) {
    if (fixPackage(path.join(BFCHAIN_MODULE_DIR, projectName, "package.json"))) {
      console.log('fixed', projectName)
    };

  }
}
function fixPackage(packageJson) {
  const content = fs.readFileSync(packageJson, "utf8");
  const fixedContent = content.replace(`"module":`, `"-module":`);
  if (fixedContent !== content) {
    fs.writeFileSync(packageJson, fixedContent);
    return true
  }
}

function doReplace(dirname) {
  const dirnameList = [];
  const filenameList = [];
  for (const somename of fs.readdirSync(dirname)) {
    if (fs.statSync(path.join(dirname, somename)).isFile()) {
      filenameList.push(somename);
    } else {
      dirnameList.push(somename);
    }
  }

  const browserJsList = filenameList.filter((filename) => filename.endsWith(".browser.js"));
  const replaceList = browserJsList
    .map((filename) => {
      const jsname = filename.replace(".browser.js", ".js");
      if (filenameList.includes(jsname)) {
        return { browserJs: path.join(dirname, filename), js: path.join(dirname, jsname) };
      }
    })
    .filter(Boolean);
  for (const re of replaceList) {
    fs.writeFileSync(re.js, fs.readFileSync(re.browserJs, "utf-8"));
    console.log("替换了", re.js);
  }

  for (const subdirname of dirnameList) {
    doReplace(path.join(dirname, subdirname));
  }
}
