import { Component, Input } from '@angular/core'
import './i-backbutton.scss'
import { NavController } from '@ionic/angular'
import { Router } from '@angular/router'

@Component({
  selector: 'i-backbutton',
  templateUrl: 'i-backbutton.html',
})
export class IBackButton {
  @Input() href?: string
  @Input() useWhiteIcon?: boolean
  @Input() preventDefault: boolean = false
  @Input() direction: 'back' | 'forward' | 'root' = 'back'

  constructor(private nav: NavController,private router: Router) {
  }

  handleClick() {
    debugger
    if (this.preventDefault) return
    this.nav.setDirection(this.direction)

    if (this.href) {
      this.router.navigateByUrl(this.href)
    } else {
      this.nav.back()
    }
  }
}
