import { createAnimation, LoadingController } from '@ionic/angular'
import { FanyiPipe } from '@pipes/fanyi/fanyi'

const leaveAnimation = (el) => {
  const wrapper = createAnimation().addElement(el)
    .beforeStyles({ opacity: 1 }).afterStyles({ opacity: 0 })
    .fromTo('opacity', 1, 0).duration(650).easing('ease')
  const backdrop = createAnimation().addElement(el.firstElementChild)
    .fromTo('opacity', .3, 0).duration(450)
  return createAnimation().addAnimation(wrapper).addAnimation(backdrop)
}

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
/**
 * 拦截配置表单切换tab页时，判断表单是否有修改，若用户
 * 选择放弃修改，则还原对应的设置字段
 * 
 * @param confPartName 配置字段，填写对应要还原的配置
 * ```
 * - 填null则表示还原所有config字段
 * - 不填或填写undefined表示不还原
 * ```
 */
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

// export function DAForm(params:{fileName:string}) {
//   return function(constructor: Function) {
//     constructor.prototype.__transformData = function(){
//       this.data.forEach((item, index) => {
//         this.displayColumn.push((index + 1).toString())
//         this.dataSource.forEach((item2, index2) => {
//           this.dataSource[index2][index + 1] = item[this.dataSource[index2]['aa']]
//         })
//       })
//     }
//     const transpositionFn = constructor.prototype.transposition
//     constructor.prototype.transposition = function(...args) {
//       transpositionFn.apply(this, args)
//       this.__transformData()
//     }
//     // const exportExcelFn = constructor.prototype.exportExcel
//     // constructor.prototype.exportExcel = function(...args) {
//     //   exportExcelFn.apply(this, args)
//     //   daExportExcel(this.data,this.dataSource,params.fileName)
//     //   this.snackBar.success('已保存至Download目录')
//     // }
//   }
// }