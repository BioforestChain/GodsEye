import { Component, ViewChild, Input } from '@angular/core'
import './config-input.scss'
import { FormGroup, AbstractControl } from '@angular/forms'
@Component({
  selector: 'config-input',
  templateUrl: 'config-input.html',
})
export class ConfigInput {
  @Input() label: string = ''
  @Input() unit?
  @Input() form: FormGroup
  @Input() controlName: string
  @Input() placeholder: string
  @Input() disabled: boolean = false
  @Input() errRequired?: string
  @Input() errMin?: string
  @Input() errMax?: string
  @Input() errMinOrMax?: string
  @Input() errPattern?: string
  get err() {
    const c = this.form.controls[this.controlName]
    if (!c) return null
    if (c.hasError('required')) {
      return this.errRequired
    }
    if (c.hasError('min') || c.hasError('max')) {
      return this.errMinOrMax
    }
    if (c.hasError('min')) {
      return this.errMin
    }
    if (c.hasError('max')) {
      return this.errMax
    }
    if (c.hasError('pattern')) {
      return this.errPattern
    }
    return null
  }
}
