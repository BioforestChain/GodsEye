import { Component, Input } from '@angular/core'
import './i-backbutton.scss'
import { NavController } from '@ionic/angular'

@Component({
  selector: 'i-backbutton',
  templateUrl: 'i-backbutton.html',
})
export class IBackButton {
  @Input() href?: string
  @Input() useWhiteIcon?: boolean
  @Input() preventDefault: boolean = false
  @Input() direction: 'back' | 'forward' | 'root' = 'back'

  constructor(private nav: NavController) {
  }

  handleClick() {
    if (this.preventDefault) return
    let router
    if (this.direction === 'back') {
      router = this.nav.navigateBack
    }
    if (this.direction === 'forward') {
      router = this.nav.navigateForward
    }
    if (this.direction === 'root') {
      router = this.nav.navigateRoot
    }

    if (this.href) {
      router.navigateByUrl(this.href)
    } else {
      this.nav.back()
    }
  }
}
