import { Injectable } from '@angular/core'
import { MatBottomSheet, MatBottomSheetConfig } from '@angular/material/bottom-sheet'
import { FilterDialog, FilterDialogData } from '@components/filter-dialog/filter-dialog'

@Injectable()
export class Filter {
  constructor(private bottomSheet: MatBottomSheet) {}
  open(data: FilterDialogData, config?: MatBottomSheetConfig) {
    return this.bottomSheet.open(FilterDialog, {
      hasBackdrop: false,
      ...config,
      data: data,
    })
  }
}
