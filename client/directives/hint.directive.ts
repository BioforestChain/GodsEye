import { Directive, HostListener, Input } from '@angular/core'
import { MatDialogRef } from '@angular/material/dialog'
import { ConfirmDialog } from '@components/confirm-dialog/confirm-dialog'
import { Confirm } from '@helpers/confirm'
import { fromEvent } from 'rxjs'

@Directive({
  selector: '[appHint]',
})
export class HintDirective {
  constructor(private confirm: Confirm) {
    this.eventSub = fromEvent<CustomEvent<undefined>>(window,'onclosehintrequest').subscribe(e=>{
      this.eventSub.unsubscribe()
      if(this.dialogRef){
        this.dialogRef.close()
      }
    })
  }

  @Input() hintTitle: string = ''
  @Input() hintContent: string = ''
  eventSub
  dialogRef: MatDialogRef<ConfirmDialog,any>
  @HostListener('click')
  onClick() {
    this.dialogRef = this.confirm.open(
      {
        title: this.hintTitle,
        content: this.hintContent,
        type: 'float-tip',
      },
      { disableClose: false }
    )
  }
}
