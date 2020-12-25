import { Directive, HostListener, Input } from '@angular/core'

@Directive({
  selector: '[appInputInteger]',
})
export class InputIntegerDirective {
  constructor() {}

  @Input() allowNegtiveNumber = false
  @HostListener('ionChange', ['$event'])
  onChange(event) {
    const v = event.detail.value
    if (v === '') {
      return
    }
    if (v[0] === '-' && this.allowNegtiveNumber && v.length === 1) {
      // 允许负数
      return
    }
    const isNegtive = v[0] === '-'
    let transformedValue = 0
    if (typeof event.target.value === 'string') {
      transformedValue = parseInt(v.replace(/[^\d]/g, ''))
    }
    if (typeof event.target.value === 'number') {
      transformedValue = parseInt(v.replace(/[^\d]/g, ''))
    }
    if (Number.isNaN(transformedValue)) {
      // 避免显示NaN
      event.target.value = ''
      return
    }
    if (isNegtive && this.allowNegtiveNumber) {
      transformedValue = transformedValue * -1
    }
    event.target.value = transformedValue
  }
}
