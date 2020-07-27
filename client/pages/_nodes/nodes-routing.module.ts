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
import { MatSidenavModule } from '@angular/material/sidenav'
import { IonicModule } from '@ionic/angular'

import { NodesComponents } from './nodes.components'
import { NodesChainList } from './nodes-chain-list/nodes-chain-list'
import { NodesChainAdd } from './nodes-chain-add/nodes-chain-add'
import { NodesAccountManager } from './nodes-account-manager/nodes-account-manager'
import { NodesAccountAdd } from './nodes-account-add/nodes-account-add'
import { NodesServerManager } from './nodes-server-manager/nodes-server-manager'
import { NodesServerShutdown } from './nodes-server-shutdown/nodes-server-shutdown'

import { StatItem } from '@pages/server/components/stat-item/stat-item'


const routes: Routes = [
  {
    path: '',
    component: NodesComponents,
    children: [
      { path: 'chain-list', component: NodesChainList },
      { path: 'chain-add', component: NodesChainAdd },
      { path: 'account-manager', component: NodesAccountManager },
      { path: 'account-add', component: NodesAccountAdd },
      { path: 'server-manager', component: NodesServerManager },
      { path: 'server-shutdown', component: NodesServerShutdown },
      { path: '**', redirectTo: 'chain-list' }
    ],
  },
]

@NgModule({
  entryComponents: [],
  declarations: [NodesComponents, NodesChainList, NodesChainAdd, StatItem, NodesServerShutdown, NodesServerManager],
  imports: [
    IonicModule,
    CommonModule,
    ComponentsModule,
    PipesModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatSidenavModule,
    RouterModule.forChild(routes),
  ],
  providers: [],
})
export class TabsRoutingModule {
  constructor() {
  }
}
