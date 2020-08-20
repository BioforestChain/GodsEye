console.log('starting by dev index.js')
const child_process = require('child_process')
const nodemon = require('nodemon')
const mongoose = require('mongoose')
const platform = process.platform
const mongoDbUrl = `mongodb://bnqkl:bfchain2019@127.0.0.1:27027/god_eyes?authSource=admin`
process.env.NODE_ENV = 'dev'

const closeMongo = async () => {
  try {
    setTimeout(() => {
      process.exit(0)
    }, 10000)
    await mongoose.connect(mongoDbUrl, { useNewUrlParser: true, useUnifiedTopology: true })
    await mongoose.connection.useDb('admin').db.command({ shutdown: 1, force: true })
  } catch (e) {
    process.exit(0)
  }
}

nodemon({ script: './build/index.js' })

process.on('SIGINT', async () => {
  console.log('SIGINT ......')
  await closeMongo()
  process.exit(0)
})
process.on('SIGHUP', async () => {
  console.log('SIGHUP ......')
  await closeMongo()
  process.exit(0)
})
process.on('SIGTERM', async signal => {
  console.log('SIGTERM ......')
  await closeMongo()
  process.exit(0)
})
