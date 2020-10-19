import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Routes, RouterModule } from '@angular/router'

import { PipesModule } from '@pipes/pipes.module'
import { ComponentsModule } from '@components/components.module'

import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { MatButtonModule } from '@angular/material/button'
import { MatDialogModule } from '@angular/material/dialog'
import { MatInputModule } from '@angular/material/input'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIconModule } from '@angular/material/icon'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { MatSidenavModule } from '@angular/material/sidenav'
import { MatToolbarModule } from '@angular/material/toolbar'
import { MatCheckboxModule } from '@angular/material/checkbox'
import { IonicModule } from '@ionic/angular'

import { ChainComponents } from './chain.components'
import { ChainList } from './chain-list/chain-list'
import { ChainAdd } from './chain-add/chain-add'
import { StatItem } from '@pages/_server/components/stat-item/stat-item'
import { ChainAdminManage } from './chain-admin-manage/chain-admin-manage'

const routes: Routes = [
  {
    path: '',
    component: ChainComponents,
    children: [
      { path: 'list', component: ChainList },
      { path: 'add', component: ChainAdd },
      { path: 'admin-manage/:gensisBlockSignature', component: ChainAdminManage },
      { path: '**', redirectTo: 'list' },
    ],
  },
]

@NgModule({
  entryComponents: [],
  declarations: [ChainComponents, ChainList, ChainAdd, ChainAdminManage, StatItem],
  imports: [
    CommonModule,
    ComponentsModule,
    PipesModule,
    FormsModule,
    ReactiveFormsModule,
    MatSidenavModule,
    MatSnackBarModule,
    MatDialogModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatToolbarModule,
    MatCheckboxModule,
    IonicModule,
    RouterModule.forChild(routes),
  ],
  providers: [],
})
export class ChainRoutingModule {
  constructor() {}
}
