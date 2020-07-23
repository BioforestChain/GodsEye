import { Component, Inject } from '@angular/core'

import './i-snackbar.scss'
import { MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar'

@Component({
  selector: 'i-snackbar',
  templateUrl: 'i-snackbar.html',
})
export class ISnackBar {
  defaultIcon = 'done'
  defaultMessage = ''
  constructor(
    @Inject(MAT_SNACK_BAR_DATA)
    public data: {
      icon: string
      message: string
    }
  ) {}
}
