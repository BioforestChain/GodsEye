// @ts-check

/**
 * 更新 coretools 后运行这个脚本
 *
 */

const fs = require('fs')
const rootPath = process.cwd() + '/node_modules/@bfchain'

function removeFiles(targetPath) {
  if (!fs.existsSync(targetPath)) {
    return
  }
  if (fs.statSync(targetPath).isDirectory()) {
    const files = fs.readdirSync(targetPath)
    for (const file of files) {
      const curPath = targetPath + '/' + file
      if (fs.statSync(curPath).isDirectory()) {
        // 递归获取文件夹
        removeFiles(curPath)
      } else {
        fs.unlinkSync(curPath)
      }
    }
    fs.rmdirSync(targetPath)
  } else {
    fs.unlinkSync(targetPath)
  }
}

function removeUselessDir(rootPath) {
  const files = fs.readdirSync(rootPath)
  for (const file of files) {
    const curPath = rootPath + '/' + file
    if (file.includes('devkit') || file.includes('node_modules')) {
      continue
    }

    if (fs.statSync(curPath).isDirectory()) {
      if (file.includes('esm') || file.includes('cjs-es5') || file.includes('test')) {
        removeFiles(curPath)
        console.log(`移除文件夹 ${curPath}`)
      } else {
        removeUselessDir(curPath)
      }
    } else {
      if (file.includes('.tsbuildinfo')) {
        removeFiles(curPath)
      }
    }
  }
}

console.log('removeUselessDir begin')
removeUselessDir(rootPath)
console.log('removeUselessDir end')
