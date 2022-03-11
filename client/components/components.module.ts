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
import { MatChipsModule } from '@angular/material/chips'
import { MatBottomSheetModule } from '@angular/material/bottom-sheet'

import { IonicModule } from '@ionic/angular'

import { PipesModule } from '@pipes/pipes.module'

import { ConfirmDialog } from './confirm-dialog/confirm-dialog'
import { SliderVerify } from './slider-verify/slider-verify'
import { ISnackBar } from './i-snackbar/i-snackbar'
import { IBackButton } from './i-backbutton/i-backbutton'
import { ContentTip } from './content-tip/content-tip'
import { NodeDelay } from './node-delay/node-delay'
import { StatItem } from './stat-item/stat-item'
import { ResultPage } from './result-page/result-page'
import { TitleRightButton } from './title-right-button/title-right-button'
import { SearchPage } from './search-page/search-page'
import { FilterDialog } from './filter-dialog/filter-dialog'

const components = [
  ConfirmDialog,
  SliderVerify,
  ISnackBar,
  IBackButton,
  ContentTip,
  NodeDelay,
  StatItem,
  ResultPage,
  TitleRightButton,
  SearchPage,
  FilterDialog,
]
@NgModule({
  declarations: [...components],
  entryComponents: [ISnackBar, ConfirmDialog, ResultPage, SearchPage, FilterDialog],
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
    MatChipsModule,
    MatBottomSheetModule,
    RouterModule,
  ],
  exports: [...components],
})
export class ComponentsModule {}
