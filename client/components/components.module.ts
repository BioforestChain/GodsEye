import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { TranslateModule } from '@ngx-translate/core'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { RouterModule } from '@angular/router'

import { MatButtonModule } from '@angular/material/button'
import { MatDialogModule } from '@angular/material/dialog'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { MatInputModule } from '@angular/material/input'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIconModule } from '@angular/material/icon'

import { IonicModule } from '@ionic/angular'

import { PipesModule } from '@pipes/pipes.module'

import { SimpleDialog } from './simple-dialog/simple-dialog'
import { SliderVerify } from './slider-verify/slider-verify'
import { GeDialog } from './ge-dialog/ge-dialog'
import { GeSnackbar } from './ge-snackbar/ge-snackbar'
import { Snackbar } from './snackbar/snackbar'


const components = [
  SimpleDialog,
  SliderVerify,
  GeDialog,
  GeSnackbar,
  Snackbar
]
@NgModule({
  declarations: [...components],
  imports: [
    IonicModule,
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
    MatIconModule,
    RouterModule
  ],
  exports: [...components],
})
export class ComponentsModule {}
