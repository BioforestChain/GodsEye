const path = require('path')
// const os = require('os')
// const ifaces = os.networkInterfaces()
// let ip
// for (const ifname in ifaces) {
//   ifaces[ifname].forEach(iface => {
//     if (iface.family !== 'IPv4' || iface.internal !== false) {
//       return
//     }
//     ip = iface.address
//   })
//   if (ip) {
//     break
//   }
// }
// console.log(`using local ip address: ${ip} ..................................`)

const baseDir = path.resolve(process.cwd())
module.exports = {
  baseDir,
  port: 3001,
  host: 'localhost',
}
