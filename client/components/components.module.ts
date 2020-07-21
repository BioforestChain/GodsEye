import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { TranslateModule } from '@ngx-translate/core'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { RouterModule } from '@angular/router'
import { MatButtonModule } from '@angular/material/button'
import { MatDialogModule } from '@angular/material/dialog'
import { MatInputModule } from '@angular/material/input'
import { MatFormFieldModule } from '@angular/material/form-field'
import { PipesModule } from '@pipes/pipes.module'

import { SimpleDialog } from './simple-dialog/simple-dialog'
import { SliderVerify } from './slider-verify/slider-verify'
import { MatIconModule } from '@angular/material/icon'

const components = [
  SimpleDialog,
  SliderVerify
]
@NgModule({
  declarations: [...components],
  imports: [
    PipesModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    TranslateModule,
    RouterModule
  ],
  exports: [...components],
})
export class ComponentsModule {}
