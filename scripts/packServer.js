const { exec } = require('pkg')
const path = require('path')
const { readFileSync, writeFileSync, unlinkSync } = require('fs')

function removeDevDependencies() {
  const originPackage = readFileSync(process.cwd() + '/package.json')
  const package = JSON.parse(originPackage.toString())
  delete package.devDependencies
  writeFileSync(process.cwd() + '/package.json', JSON.stringify(package))
  writeFileSync(process.cwd() + '/temp.json', originPackage)
}
function writeBackDevDependencies() {
  const originPackage = readFileSync(process.cwd() + '/temp.json')
  writeFileSync(process.cwd() + '/package.json', originPackage)
  unlinkSync(process.cwd() + '/temp.json')
}

const packageJson = path.join(__dirname, '../package.json')
const output = path.join(__dirname, '../build/godeye.exe')

// 不移除dev依赖也不影响
const needRemoveDevDependencies = false

let devDepRemoved = false
try {
  if (needRemoveDevDependencies) {
    removeDevDependencies()
    devDepRemoved = true
  }
  exec([packageJson, '--output', output, '--options', 'max_old_space_size=8172,no_deprecation'])
} catch (e) {
} finally {
  if (devDepRemoved) {
    writeBackDevDependencies()
  }
}
