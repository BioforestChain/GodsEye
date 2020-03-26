import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { PipesModule } from '@pipes/pipes.module'
import { TranslateModule } from '@ngx-translate/core'


import { RouterModule } from '@angular/router'
import { SimpleDialog } from './simple-dialog/simple-dialog'
import { MatButtonModule } from '@angular/material/button'
import { MatDialogModule } from '@angular/material/dialog'

const components = [
  SimpleDialog
]
@NgModule({
  declarations: [...components],
  imports: [
    PipesModule,
    CommonModule,
    MatButtonModule,
    MatDialogModule,
    TranslateModule,
    RouterModule
  ],
  exports: [...components],
})
export class ComponentsModule {}
