import { Injectable } from '@angular/core'
import { FormGroup } from '@angular/forms'

@Injectable()
export class NodeConfigHelper {
  setControlFor(fg: FormGroup, predict: (x: string) => boolean, enable) {
    const ctrls = fg.controls
    Object.keys(ctrls).forEach(k => {
      if (predict(k)) {
        if (enable) {
          ctrls[k].enable()
        } else {
          ctrls[k].disable()
        }
      }
    })
  }
  setupForm(f, config) {
    const obj={}
    Object.keys(config).forEach(k => {
      const fg = f.get(k)
      if (fg) {
        obj[k]=config[k]
      } 
      if (fg instanceof FormGroup) {
        this.setupForm(fg, config[k])
      }
    })
    f.setValue(obj)
  }
}
