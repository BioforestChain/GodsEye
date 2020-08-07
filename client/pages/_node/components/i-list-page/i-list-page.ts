import { Component, Input, Output, EventEmitter, ContentChild, TemplateRef } from '@angular/core'
import './i-list-page.scss'

@Component({
  selector: 'i-list-page',
  templateUrl: 'i-list-page.html',
})
export class IListPage {
  localList: { item: any; selected: boolean }[] = []
  @ContentChild(TemplateRef, { static: false }) template: TemplateRef<any>
  @Input() selectable: boolean
  @Input() set data(l: any[]) {
    this.localList = l.map(x => {
      return { item: x, selected: false }
    })
  }
  @Input() checkAllText?: string
  @Input() submitText?: string
  get selectedCount() {
    return this.localList.filter(x => x.selected).length
  }
  get totalCount() {
    return this.localList.length
  }
  handleSubmit() {
    if (this.selectable) {
      const selectedItems = this.localList.filter(x => x.selected).map(x => x.item)
      this.submit.emit(selectedItems)
    } else {
      this.submit.emit(this.localList.map(x => x.item))
    }
  }
  selectAll() {
    if (this.localList) {
      this.localList.forEach(x => (x.selected = true))
    }
  }
  deSelectAll() {
    if (this.localList) {
      this.localList.forEach(x => (x.selected = false))
    }
  }
  handleCheckAllChange(checked: boolean) {
    if (checked) {
      this.selectAll()
    } else {
      this.deSelectAll()
    }
  }

  /**
   * 如果没有启用选择就提交所有数据，如果有启用选择就提交选择的数据
   */
  @Output() submit = new EventEmitter<any[]>()
}
