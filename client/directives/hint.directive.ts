import { Directive, HostListener, Input } from '@angular/core'
import { Confirm } from '@helpers/confirm'

@Directive({
  selector: '[appHint]',
})
export class HintDirective {
  constructor(private confirm: Confirm) {
  }

  @Input() hintTitle: string = ''
  @Input() hintContent: string = ''

  @HostListener('click')
  onClick() {
    this.confirm.open({
      title: this.hintTitle,
      content: this.hintContent,
      type: 'float-tip',
    }, { disableClose: false })
  }
}
