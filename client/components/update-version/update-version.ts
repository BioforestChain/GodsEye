import { AfterContentInit, AfterViewChecked, Component, Inject, Input, OnInit } from '@angular/core'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { FormControl, FormGroup, Validators } from '@angular/forms'
import { ErrorStateMatcher } from '@angular/material/core'
import './update-version.scss'

@Component({
  selector: 'update-version',
  templateUrl: 'update-version.html',
})
export class UpdateVersion implements OnInit {
  form = new FormGroup({
    description: new FormControl('', [Validators.required]),
    content: new FormControl('', [Validators.required]),
  })
  constructor(
    public dialogRef: MatDialogRef<UpdateVersion>,
    @Inject(MAT_DIALOG_DATA) public data
  ) {
  }
  ngOnInit() {
    this.form.setValue({
      description: this.data.description || '',
      content: this.data.content || ''
    })
  }

  submit() {
    if (this.form.status === 'INVALID') {
      return
    }
    this.dialogRef.close(Object.assign({}, this.form.value, { id: this.data.id }))
  }
  close() {
    this.dialogRef.close()
  }
}
