const fs = require('fs')
const logPath = process.cwd() + '/logs'
const files = fs.readdirSync(logPath)
const now = Date.now()
for (const file of files) {
  const _file = logPath + `/${file}`
  const a = fs.statSync(_file)
  const createT = a.mtimeMs
  if (now - createT > 60 * 60 * 24 * 3 * 1000) {
    console.log(`${_file}, ${now - createT}`)
    fs.unlinkSync(_file)
  }
}
// console.log(files)
// fs.statSync()
