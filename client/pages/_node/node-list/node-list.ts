import { Component } from '@angular/core'
import './node-list.scss'

@Component({
  selector: 'node-list',
  templateUrl: 'node-list.html',
})
export class NodeList {
  successObj = {
    msg: '绑定完成',
    count: 4,
  }
  failedObj = {
    msg: '绑定失败',
    count: 34,
  }
}
