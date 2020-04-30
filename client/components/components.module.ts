import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { TranslateModule } from '@ngx-translate/core'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { RouterModule } from '@angular/router'
import { MatButtonModule } from '@angular/material/button'
import { MatDialogModule } from '@angular/material/dialog'

import { SimpleDialog } from './simple-dialog/simple-dialog'
import { NodeSecret } from './node-secret/node-secret'
import { MatInputModule } from '@angular/material/input'
import { UpdateVersion } from './update-version/update-version'
import { AppNavbar } from './app-navbar/app-navbar'
import { MatFormFieldModule } from '@angular/material/form-field'
import { PipesModule } from '@pipes/pipes.module'

const components = [
  AppNavbar,
  SimpleDialog,
  NodeSecret,
  UpdateVersion,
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
    TranslateModule,
    RouterModule
  ],
  exports: [...components],
})
export class ComponentsModule {}
