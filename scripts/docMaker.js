'use strict'
Object.defineProperty(exports, '__esModule', { value: true })
const fs = require('fs')
const path = require('path')

//涉及到的文件和路径
const docFilePath = path.join(__dirname, '../docs/godeyesApiDoc.md')
const commonFile = fs.readFileSync(path.join(__dirname, '../server/common.ts'), { encoding: 'utf8' })
const argsFile = fs.readFileSync(path.join(__dirname, '../server/typings/api.ts'), { encoding: 'utf8' })

//需要用到的正则
const apiOptionReg = /export const API_OPTION = {([\s\S]*?)\n}/
const titleReg = /[^\/\/].\/\*\*([^\*]+) \*\/\r\n/
const optionReg = /({.*})/
const methodReg = /HTTP_METHODS\.([^,]*),/
const pathReg = /path: '([^']*)'/
const tagReg = /\/\s+([^ :]*):/
const argBodyReg = /body:\s+{([\s\S]*)}\s+query/
const argQueryReg = /query:\s+{([\s\S]*?)}\s+/
const argFilesReg = /files:\s+{([\s\S]*?)}\s+/
const importReg = /import\('..\/common'\)\.(.*)/

const importSet = new Set()

/**
 * 获取正则结果
 */
const getRegResultString = (reg, str) => {
  const result = reg.exec(str)
  if (!result) throw new Error(`${str} not match`)
  return result[1]
}
const getExportString = (tag) => {
  const exportReg = new RegExp(`export[\\s\\S]*?(${tag}[\\s\\S]*?\n})`)
  return getRegResultString(exportReg, commonFile)
}
const getArgsString = (tag, str) => {
  const result = new RegExp(`(?<=${tag}:)[\\s\\S]*?}\\s+(?=[A-Z\\/])`).exec(str)
  if (!result) throw new Error(`apiType Error: ${tag}`)
  const apiTypeResult = result[0]
  const body = getRegResultString(argBodyReg, apiTypeResult)
  const query = getRegResultString(argQueryReg, apiTypeResult)
  let files = undefined
  try {
    files = getRegResultString(argFilesReg, apiTypeResult)
  } catch {}
  const returnData = body || query || files || ''
  let importType = undefined
  try {
    importType = getRegResultString(importReg, returnData)
    importSet.add(importType)
  } catch {}
  return returnData
}
let docString = ''
let count = 0
let reduceString = getRegResultString(apiOptionReg, commonFile)
let titleRegResult = titleReg.exec(reduceString)

while (titleRegResult) {
  reduceString = reduceString.slice(titleRegResult.index + 1)
  const title = titleRegResult[1]
  const optionString = getRegResultString(optionReg, reduceString)
  const tag = getRegResultString(tagReg, reduceString)
  const method = getRegResultString(methodReg, optionString)
  const path = getRegResultString(pathReg, optionString)
  let args = getArgsString(tag, argsFile)
  //todo 接口返回值
  const str = `
  - **${++count}.${title}**
  - _method:_ ${method}
  - _path:_ ${path}
  - _args:_
  ${args}
  `
  docString += str + '\n---'
  titleRegResult = titleReg.exec(reduceString)
}

fs.writeFileSync(docFilePath, '')
fs.appendFileSync(docFilePath, docString)
fs.appendFileSync(docFilePath, '\n```')
importSet.forEach((v) => {
  const result = getExportString(v)
  fs.appendFileSync(docFilePath, '\n' + result)
})
fs.appendFileSync(docFilePath, '\n```')
//# sourceMappingURL=docMaker.js.map
