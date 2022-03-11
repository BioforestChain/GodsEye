import { Component, Inject, ViewChild } from '@angular/core'
import { MatBottomSheetRef, MAT_BOTTOM_SHEET_DATA } from '@angular/material/bottom-sheet'

import './filter-dialog.scss'
export interface FilterDialogData {
  criteria?: string
  debounce?: number
  onQuery: (criteria: string) => void
}

@Component({
  selector: 'filter-dialog',
  templateUrl: 'filter-dialog.html',
})
export class FilterDialog {
  @ViewChild('ipt') ipt
  debounce = 100
  constructor(public dialogRef: MatBottomSheetRef<FilterDialog>, @Inject(MAT_BOTTOM_SHEET_DATA) public data: FilterDialogData) {
    if (data.debounce) {
      this.debounce = data.debounce
    }
    setTimeout(() => {
      this.ipt.setFocus()
    }, 500)
  }
  handleKeydown(event) {
    if (event.code === 'Enter') {
      this.close()
    }
  }
  close(status = false) {
    this.dialogRef.dismiss(status)
  }
}
