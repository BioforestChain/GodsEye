import { Component, Input } from '@angular/core'
import { Location } from '@angular/common'
import './i-backbutton.scss'
import { Router } from '@angular/router'

@Component({
  selector: 'i-backbutton',
  templateUrl: 'i-backbutton.html',
})
export class IBackButton {
  @Input() href?: string
  @Input() useWhiteIcon?: boolean
  @Input() preventDefault: boolean = false
  constructor(private router: Router, private location: Location) {}
  handleClick() {
    if (this.preventDefault) return
    if (this.href) {
      this.router.navigateByUrl(this.href)
    } else {
      this.location.back()
    }
  }
}
