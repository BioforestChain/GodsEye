import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { TranslateModule } from '@ngx-translate/core'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { RouterModule } from '@angular/router'
import { MatButtonModule } from '@angular/material/button'
import { MatDialogModule } from '@angular/material/dialog'

import { GeDialog } from './ge-dialog/ge-dialog'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { MatInputModule } from '@angular/material/input'
import { MatFormFieldModule } from '@angular/material/form-field'
import { PipesModule } from '@pipes/pipes.module'
import { MatIconModule } from '@angular/material/icon'
import { GeSnackbar } from './ge-snackbar/ge-snackbar'
import { Snackbar } from './snackbar/snackbar'

import { SliderVerify } from './slider-verify/slider-verify'


const components = [SliderVerify, GeDialog, GeSnackbar,Snackbar]
@NgModule({
  declarations: [...components],
  imports: [
    MatIconModule,
    PipesModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatSnackBarModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    TranslateModule,
    RouterModule,
  ],
  exports: [...components],
})
export class ComponentsModule {}
