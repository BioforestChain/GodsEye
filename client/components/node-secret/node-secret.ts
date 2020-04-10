import { Component } from '@angular/core'
import { MatDialogRef } from '@angular/material/dialog'
import { FormControl, Validators } from '@angular/forms'
import { ErrorStateMatcher } from '@angular/material/core'
import './node-secret.scss'

@Component({
  selector: 'node-secret',
  templateUrl: 'node-secret.html',
})
export class NodeSecret {
  passwordFormControl = new FormControl('', [
    Validators.required
  ])
  password = new ErrorStateMatcher()
  constructor(
    public dialogRef: MatDialogRef<NodeSecret>,
  ) {
  }
  submit() {
    if (this.passwordFormControl.status === 'INVALID') {
      return
    }
    this.dialogRef.close(this.passwordFormControl.value)
  }
  close() {
    this.dialogRef.close()
  }
}
