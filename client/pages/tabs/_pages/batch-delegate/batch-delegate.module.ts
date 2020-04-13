import { NgModule } from '@angular/core'
import { BatchDelegate } from './batch-delegate'
import { RouterModule } from '@angular/router'
import { MatDialogModule } from '@angular/material/dialog'
import { MatButtonModule } from '@angular/material/button'
import { MatCardModule } from '@angular/material/card'
import { MatIconModule } from '@angular/material/icon'
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'
import { CommonModule } from '@angular/common'
@NgModule({
  declarations: [BatchDelegate],
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    RouterModule.forChild([{ path: '', component: BatchDelegate }]),
  ]
})
export class BatchDelegateModule {}
