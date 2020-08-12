import { Component, Input, Output, EventEmitter } from '@angular/core'
import './operation-result.scss'

type Preset = 'node-add' | 'node-delete' | 'node-change-password' | 'node-add-delegate' | 'node-bind-delegate'
@Component({
  selector: 'operation-result',
  templateUrl: 'operation-result.html',
})
export class OperationResult {
  _preset: Preset
  @Input() msg: string
  @Input() successCount: number
  @Input() failedCount: number
  @Input() successMsg: string
  @Input() failedMsg: string
  @Input() set preset(p: Preset) {
    this._preset = p
    switch (p) {
       case 'node-add':
        {
          this.msg = 'n_addComplete'
          this.successMsg = 'n_addComplete'
          this.failedMsg = 'n_addFailed'
        }
        break
      case 'node-add-delegate':
        {
          this.msg = 'n_addComplete'
          this.successMsg = 'n_addComplete'
          this.failedMsg = 'n_addFailed'
        }
        break
      case 'node-bind-delegate':
        {
          this.msg = 'n_bindComplete'
          this.successMsg = 'n_bindComplete'
          this.failedMsg = 'n_bindFailed'
        }
        break
      case 'node-delete':
        {
          this.msg = 'n_deleteComplete'
          this.successMsg = 'n_deleteComplete'
          this.failedMsg = 'n_deleteFailed'
        }
        break
      case 'node-change-password':
        {
          this.msg = 'n_changePasswordComplete'
          this.successMsg = 'n_changePasswordComplete'
          this.failedMsg = 'n_changePasswordFailed'
        }
        break
    }
  }
  @Output() done = new EventEmitter()
  @Output() failedClick = new EventEmitter()
}
