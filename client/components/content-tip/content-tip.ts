import { Component, Input, OnInit } from '@angular/core'

import './content-tip.scss'
import { AppService } from '@app/app.service'

@Component({
  selector: 'content-tip',
  templateUrl: 'content-tip.html',
})
export class ContentTip implements OnInit {
  @Input() text = ''
  @Input() subject? = ''
  @Input() type: 'info' | 'warn' = 'info'
  show = false
  // cache = this.appService.getUserUICache()
  constructor(private appService: AppService){}
  ngOnInit() {
    // if (!this.cache[this.subject]) {
    //   this.show = true
    // }
    this.show = true
  }
  close(){
    this.show = false
    // this.cache[this.subject] = true
    // this.appService.setUserUICache(this.cache)
  }
}
