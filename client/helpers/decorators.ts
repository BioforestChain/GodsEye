import { LoadingController } from '@ionic/angular'
import { FanyiPipe } from '@pipes/fanyi/fanyi'
export function asyncLoadingGenerator(msg?: string) {
  return function asyncLoadingWrap(target, propKey: string, descriptor: PropertyDescriptor) {
    const sourceFn = descriptor.value
    descriptor.value = async function(...args) {
      const loadingCtrl: LoadingController = this.loadingController
      if (!(loadingCtrl instanceof LoadingController)) {
        throw new Error(target.constructor.name + ' 缺少 LoadingController 依赖')
      }
      msg = FanyiPipe.transform(msg)
      const loading = loadingCtrl.create({
        message: msg,
      })
      const res = sourceFn.apply(this, args)
      ;(await loading).present()
      if (res && res.finally) {
        return res.finally(async () => {
          ;(await loading).dismiss()
        })
      } else {
        return (await loading).dismiss()
      }
    }
    descriptor.value.sourceFn = sourceFn
    return descriptor
  }
}

export function ConfigForm(confPartName:string) {
  return function(constructor: Function) {
    const saveFn = constructor.prototype.save
    constructor.prototype.save = function(...args) {
      if (this.form.status === 'INVALID') return
      saveFn.apply(this, args)
      this.form.markAsPristine()
    }

    constructor.prototype.__configPartName=confPartName
  }
}
