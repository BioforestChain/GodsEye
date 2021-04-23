const path = require('path')
const fs = require('fs')
// const copyFiles = require('copyfiles')
const rimraf = require('rimraf')
const childProcess = require('child_process')

// 需要根据项目定制一下
const baseDir = path.resolve(__dirname, '../')
const workDir = 'dist'
// 要压缩的包
const moduleName = [
  // "@bfchain/commander",
  '@bfchain/core',
  '@bfchain/coretools',
  // "@bfchain/disk-monitor",
  // "@bfchain/duplex",
  // "@bfchain/group-transaction",
  '@bfchain/license',
  // "@bfchain/i18n",
  // "@bfchain/peer",
  '@bfchain/protobuf',
  '@bfchain/util',
]

// -------------------------------------------------------------------------------------

// 要压缩的包的别名,防止变量重复
const alias = {
  // "@bfchain/disk-monitor": "diskMonitor",
  // "@bfchain/i18n": "i18n",
}
// 随便生成一个试试 = =
moduleName.forEach((item, index) => (alias[item] = 'i' + index))
console.log(alias)
const moduleMap = {}
let defaultPackageJsonContent
function getReg(str) {
  return new RegExp('import {[\\w|,|\\s]+} from ["|\']' + str + '["|\']', 'g')
}

/**
 * 删除文件夹及子目录及文件
 */
function deleteDir(dirPath) {
  let files = []
  if (fs.existsSync(dirPath)) {
    files = fs.readdirSync(dirPath)
    files.forEach((file) => {
      let curPath = path.join(dirPath, file)
      if (fs.statSync(curPath).isDirectory()) {
        deleteDir(curPath)
      } else {
        fs.unlinkSync(curPath)
      }
    })
    fs.rmdirSync(dirPath)
  }
}

const copyFiles = (oldPath, newPath) => {
  let paths = fs.readdirSync(oldPath)
  if (!fs.existsSync(newPath)) fs.mkdirSync(newPath)
  for (const s_path of paths) {
    const oldFullPath = path.join(oldPath, s_path)
    const newFullPath = path.join(newPath, s_path)
    const stat = fs.statSync(oldFullPath)
    if (stat.isFile()) {
      // fs.renameSync(oldFullPath, newFullPath)
      fs.writeFileSync(newFullPath, fs.readFileSync(oldFullPath))
    } else if (stat.isDirectory()) {
      if (!fs.existsSync(newFullPath)) fs.mkdirSync(newFullPath)
      copyFiles(oldFullPath, newFullPath)
    }
  }
}

// 拷贝src到dist
function backupFile() {
  return new Promise((resolve) => {
    console.log(`start to remove dist...`)
    // rimraf('dist', {}, () => {
    const oldPath = path.resolve(__dirname, '../server')
    const newPath = path.resolve(__dirname, '../dist')
    deleteDir(newPath)
    console.log(`remove dist success...`)

    // "rimraf dist/bfchain && copyfiles -u 1 server/bfchain/**/* dist",
    console.log(`start to copy src...`)
    // copyFiles(
    //   [`${path.relative(__dirname, '../server')}/**/*`, `${path.relative(__dirname, '../tsconfig-base.json')}`, `${path.relative(__dirname, '../dist')}`],
    //   { up: 1 },
    //   () => {
    //     console.log(`copy src to dist finish...`)
    //     resolve()
    //   }
    // )
    copyFiles(oldPath, newPath)
    resolve()
    // })
  })
}

function clearBuildCache() {
  return Promise.all([
    new Promise((resolve) => {
      if (fs.existsSync(path.resolve(baseDir, 'build/src'))) {
        rimraf('build/src', {}, () => {
          console.log(`remove build/src success...`)
          resolve()
        })
      } else {
        resolve()
      }
    }),
    new Promise((resolve) => {
      if (fs.existsSync(path.resolve(baseDir, 'build/cache'))) {
        rimraf('build/cache', {}, () => {
          console.log(`remove build/cache success...`)
          resolve()
        })
      } else {
        resolve()
      }
    }),
  ])
}

function copyGenesisBlockDir() {
  return new Promise((resolve) => {
    copyFiles('node_modules/@bfchain/coretools-obtain-genesis-info/build/cjs-es5/genesisInfos/', 'build/src')
    console.log(`finish to copy GenesisBlock dir...`)
    resolve()
  })
}

// 扫描工作目录,读取包
function collectPackage(dir, floor) {
  const fileList = fs.readdirSync(dir)
  fileList.forEach((file) => {
    const currentPath = path.resolve(baseDir, dir, file)
    if (fs.lstatSync(currentPath).isDirectory()) {
      collectPackage(currentPath, floor + 1)
    } else {
      collectModule(currentPath, file, floor)
    }
  })
}
// 生成lib.ts文件
function collectLibs() {
  collectPackage(path.resolve(baseDir, workDir), 0)
  console.log(moduleMap)
  let libContent = ''
  moduleName.map((item) => {
    if (alias[item]) {
      if (!moduleMap[item]) return ''
      const keyList = moduleMap[item].map((key, index) => {
        const newKey = `${alias[item]}_${key}`
        moduleMap[item][index] = newKey
        return `${key} as ${newKey}`
      })
      libContent += `import { ${keyList.join(', ')} } from "${item}";\n`
    } else {
      libContent += `import { ${moduleMap[item].join(', ')} } from "${item}";\n`
    }
  })
  libContent += `\n\n\n`
  moduleName.map((item) => {
    if (!moduleMap[item]) return
    libContent += `export { ${moduleMap[item].join(', ')} };\n`
  })
  // console.log(libContent)
  fs.writeFileSync(path.resolve(baseDir, workDir, 'lib.ts'), libContent)
}

// 更改文件内容,将包引用指向lib.ts
function collectModule(currentPath, fileName, floor) {
  console.log(currentPath, fileName)
  if (/\.tsx?$/.test(fileName)) {
    // if (fileName === 'commanderHelper.ts') debugger
    let content = fs.readFileSync(path.resolve(currentPath)).toString()
    moduleName.forEach((module) => {
      if (content.includes(module)) {
        const regex = getReg(module)
        const matchList = content.match(regex)
        matchList &&
          matchList.forEach((matcher) => {
            const nameList = matcher.slice(matcher.indexOf('{') + 1, matcher.indexOf('}')).split(',')
            if (nameList[nameList.length - 1].trim() === '') {
              nameList.pop()
            }
            nameList.forEach((name) => {
              const name0 = name.trim()
              if (!moduleMap[module]) {
                moduleMap[module] = []
              }
              if (!moduleMap[module].includes(name0)) {
                moduleMap[module].push(name0)
              }
            })

            // replace source code
            let prefix
            if (floor === 0) {
              prefix = './'
            } else {
              prefix = '../'.repeat(floor)
            }
            // if (fileName === 'destoryAsset.ts') debugger
            if (alias[module]) {
              const keyList = nameList.map((key) => {
                return `${alias[module]}_${key.trim()} as ${key.trim()}`
              })
              content = content.replace(matcher, `import { ${keyList.join(', ')} } from '${prefix}lib'`)
            } else {
              content = content.replace(matcher, `import { ${nameList.join(', ')} } from '${prefix}lib'`)
            }
            fs.writeFileSync(path.resolve(currentPath), content)
          })
      }
    })
  }
}

// 将lib.ts写入tsconfig的fileList
function changeTsconfig() {
  console.log(`start to change ts config...`)
  const configPath = path.resolve(baseDir, workDir, 'tsconfig.json')
  const config = JSON.parse(fs.readFileSync(configPath).toString())
  config.files.push('lib.ts')
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2))
  console.log(`finish to change ts config...`)
}
// 更改package.json内容
function changePackageJson() {
  console.log(`start to change package.json...`)
  const PackageJsonPath = path.resolve(baseDir, 'package.json')
  defaultPackageJsonContent = JSON.parse(fs.readFileSync(PackageJsonPath).toString())
  const content = JSON.parse(fs.readFileSync(PackageJsonPath).toString())
  delete content.devDependencies
  delete content.license
  moduleName.forEach((item) => {
    if (content.dependencies[item]) {
      delete content.dependencies[item]
    }
  })
  for (let key in content.dependencies) {
    if (key.includes('dexie') || key.includes('angular') || key.includes('ngx-')) delete content.dependencies[key]
  }
  fs.writeFileSync(PackageJsonPath, JSON.stringify(content, null, 2))
  console.log(`finish to change package.json...`)
}
function restorePackageJson() {
  console.log(`start to restore ts config...`)
  fs.writeFileSync(path.resolve(baseDir, 'package.json'), JSON.stringify(defaultPackageJsonContent, null, 2))
  console.log(`finish to restore ts config...`)
}

;(async function bootstrap() {
  const relativeWorkDir = path.resolve(__dirname, `../${workDir}`)
  console.log('relativeWorkDir:', relativeWorkDir)
  await backupFile()

  console.log(`start to collect libs ...`)
  await collectLibs()
  // changeTsconfig()
  console.log(`finish to collect libs ...`)

  console.log(`start to run npm build ...`)
  try {
    await clearBuildCache()
    childProcess.execSync(`bdk-tsc -p ${relativeWorkDir}/tsconfig.json`, { stdio: ['inherit', 'inherit', 'pipe'] })
  } catch (e) {
    console.log(e)
  }
  console.log(`finish to run npm build ...`)

  console.log(`start to generator lib.js and terser ...`)
  try {
    childProcess.execSync(`ncc build ${relativeWorkDir}/lib.ts -o ${relativeWorkDir}/libCache`, { stdio: ['inherit', 'inherit', 'pipe'] })
    // 这里讲webpack改成箭头函数，才能取到上下文的require
    const libContent = fs.readFileSync(`${relativeWorkDir}/libCache/index.js`).toString()
    const replaceStr = '\\(function\\(__unusedmodule, exports, __webpack_require__\\) {'
    const newContent = libContent.replace(new RegExp(replaceStr, 'g'), '((__unusedmodule, exports, __webpack_require__) => {')
    fs.writeFileSync(`${relativeWorkDir}/libCache/index.js`, newContent)
    fs.unlinkSync(path.resolve(baseDir, 'build', 'lib.js'))
    fs.copyFileSync(path.resolve(baseDir, workDir, 'libCache', 'index.js'), path.resolve(baseDir, 'build', 'lib.js'))
  } catch (e) {
    console.log(e)
  }
  console.log(`finish to generator lib.js and terser ...`)

  // console.log(`start to copy GenesisBlock dir`)
  // await copyGenesisBlockDir()
  // console.log(`finish to copy GenesisBlock dir`)

  console.log(`start to run pkg package.json ...`)
  try {
    changePackageJson()
    const pkgTargets = process.argv[2]
    childProcess.execSync(`pkg package.json -t ${pkgTargets} --options "max_old_space_size=8172,no_deprecation"`, { stdio: ['inherit', 'inherit', 'pipe'] })
    // childProcess.execSync('pkg package.json -t node12-linux-x64 --options "max_old_space_size=8172,no_deprecation"', { stdio: ['inherit', 'inherit', 'pipe'] })
    restorePackageJson()
  } catch (e) {
    console.log(e)
  }
  console.log(`finish to run pkg package.json ...`)

  console.log(`start to remove dist and build/src...`)
  rimraf('dist', {}, () => {
    console.log(`remove dist success...`)
  })
  await clearBuildCache()

  console.log(`finish all work ....................................`)
})().catch((e) => console.log(e))
