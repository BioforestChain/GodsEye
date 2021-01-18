import { Component, Input, Output, EventEmitter } from '@angular/core'
import './title-right-button.scss'

/**
 * 这个组件对a标签做了一层包装，控制click事件的触发与否，没有什么太大用处
 * 
 * [disabled]就不触发，并且修改样式
 * 
 * 不想给每个 <a class="title-right"... 都做样式和逻辑处理，所以干脆写了这个
 * 
 * 很大一部分是为了 loading 状态服务的，基本逻辑就是，loading中的时候，操作不可用
 */
@Component({
  selector: 'title-right-button',
  templateUrl: './title-right-button.html',
})
export class TitleRightButton {
  constructor() {}

  @Input() disabled = false
  @Output() click = new EventEmitter()
  handleClick(e: Event) {
    e.stopPropagation()
    if (!this.disabled) {
      this.click.emit()
    }
  }
}
