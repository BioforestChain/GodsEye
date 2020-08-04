import { Component, Input } from '@angular/core'
import './operation-result.scss'

@Component({
  selector: 'operation-result',
  templateUrl: 'operation-result.html',
})
export class OperationResult {
  @Input() title: string
  @Input() msg: string
  @Input() success: { count: number; msg: string }
  @Input() failed: { count: number; msg: string; href: string }
  @Input() backHref?: string
  @Input() href?: string

  defaultHref = '..'
}
