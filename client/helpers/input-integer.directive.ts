import { Directive, HostListener, Input } from '@angular/core'
import { Confirm } from './confirm'
@Directive({
  selector: '[appInputInteger]',
})
export class InputIntegerDirective {
  constructor() {}
  @HostListener('ionChange', ['$event'])
  onChange(event) {
    if(event.detail.value===''){
      return
    }
    if (typeof event.target.value === 'string') event.target.value = parseInt(event.detail.value.replace(/[^\d]/g, ''))
    if (typeof event.target.value === 'number') event.target.value = parseInt(event.detail.value.replace(/[^\d]/g, ''))
  }
}
