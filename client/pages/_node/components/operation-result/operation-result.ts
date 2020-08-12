import { Component, Input, Output, EventEmitter } from '@angular/core'
import './operation-result.scss'

@Component({
  selector: 'operation-result',
  templateUrl: 'operation-result.html',
})
export class OperationResult {
  @Input() msg: string
  @Input() success: { count: number; msg: string }
  @Input() failed: { count: number; msg: string; href: string }
  @Output() done = new EventEmitter()
}
