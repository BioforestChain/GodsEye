import { Component, Input } from '@angular/core'

import './content-tip.scss'
import { AppService } from '@app/app.service'

@Component({
  selector: 'content-tip',
  templateUrl: 'content-tip.html',
})
export class ContentTip {
  @Input() text = ''
  @Input() subject = ''
  @Input() type: 'info' | 'warn' = 'info'
  constructor(private appService: AppService){}
  close(){

  }
}
