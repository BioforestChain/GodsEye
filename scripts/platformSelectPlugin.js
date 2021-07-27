const path = require('path')
const fs = require('fs')
const pluginName = 'PlatformSelectPlugin'
class PlatformSelectPlugin {
  platform = ''
  constructor(opts) {
    this.platform = opts.platform
  }
  apply(resolver) {
    const target = resolver.ensureHook('resolve')
    const hook = resolver.getHook('before-resolve')
    hook.tapAsync(pluginName, (request, resolveContext, callback) => {
      const file = request.request
      const suffixRE = new RegExp(`/\.${this.platform}\.js/`)
      const platform = this.platform

      if (!suffixRE.test(file)) {
        const selectedFile = path.join(path.dirname(file), `${path.basename(file, '.js')}.${platform}.js`)
        if (fs.existsSync(path.join(request.path, selectedFile))) {
          const obj = Object.assign({}, request, {
            request: `./${selectedFile}`,
          })
          // console.log(`[${pluginName}] selected : ${selectedFile}`)
          resolver.doResolve(target, obj, null, resolveContext, callback)
        } else {
          return callback()
        }
      } else {
        return callback()
      }
    })
  }
}
module.exports = { PlatformSelectPlugin }
