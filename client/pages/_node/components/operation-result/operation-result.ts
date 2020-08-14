import { Component, Input, Output, EventEmitter } from '@angular/core'
import './operation-result.scss'

type Preset = 'node-add' | 'node-delete' | 'node-change-password' | 'node-add-delegate' | 'node-bind-delegate'
type Action = 'bind' | 'add' | 'modify' | 'close'
interface OpResult {
  action: Action
  successCount: number
  failedItems: any[]
}

@Component({
  selector: 'operation-result',
  templateUrl: 'operation-result.html',
})
export class OperationResult {
  _preset: Preset
  _pageStatus: 'result' | 'viewFailed' = 'result'
  _selectedFailedItems: any[]
  @Input() msg: string
  @Input() failButtonText: string = '返回节点详情'

  @Input() action: Action
  @Input() successCount: number
  @Input() failedItems: any[]

  @Input() results: OpResult[]
  @Output() done = new EventEmitter()
  @Output() failedDone = new EventEmitter()

  getSuccessMsg(a: Action) {
    return `${a}Complete`
  }
  getFailedMsg(a: Action) {
    return `${a}Failed`
  }
 
  viewFailedItems(items: any[]) {
    this._selectedFailedItems = items
    this._pageStatus = 'viewFailed'
  }
}
