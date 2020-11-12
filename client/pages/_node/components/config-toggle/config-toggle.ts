import { Component, ViewChild, Input, Output, EventEmitter } from '@angular/core'
import './config-toggle.scss'
import { FormGroup, AbstractControl } from '@angular/forms'
@Component({
  selector: 'config-toggle',
  templateUrl: 'config-toggle.html',
})
export class ConfigToggle {
  @Input() label: string = ''
  @Input() form: FormGroup
  @Input() controlName: string
  @Input() disabled: boolean = false
  @Input() errRequired?: string
  @Output() change = new EventEmitter<any>()

  get err() {
    const c = this.form.controls[this.controlName]
    if (!c) return null
    if (c.hasError('required')) {
      return this.errRequired
    }

    return null
  }
}
