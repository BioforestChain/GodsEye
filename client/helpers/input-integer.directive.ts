import { Directive, HostListener, Input } from '@angular/core'
import { Confirm } from './confirm'
@Directive({
  selector: '[appInputInteger]',
})
export class InputIntegerDirective {
  constructor() {}
  @HostListener('ionChange', ['$event'])
  onChange(event) {
    event.target.value = event.detail.value.replace(/[^\d]/g, '')
  }
}
