import { Component, Inject } from '@angular/core'

import './ge-snackbar.scss'
import { MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar'

@Component({
  selector: 'ge-snackbar',
  templateUrl: 'ge-snackbar.html',
})
export class GeSnackbar {
  constructor(
      @Inject(MAT_SNACK_BAR_DATA)
    public data: {
      icon: string
      message: string
    }
  ) {}
}
