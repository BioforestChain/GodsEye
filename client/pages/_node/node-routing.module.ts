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
import { MatToolbarModule } from '@angular/material/toolbar'
import { MatTabsModule } from '@angular/material/tabs'
import { MatCheckboxModule } from '@angular/material/checkbox'
import { MatListModule } from '@angular/material/list'
import { IonicModule } from '@ionic/angular'

import { NodeComponents } from './node.components'
import { NodeList } from './node-list/node-list'
import { NodeAdd } from './node-add/node-add'
import { NodeDetail } from './node-detail/node-detail'
import { NodeBatchDelete } from './node-batch-delete/node-batch-delete'
import { NodeBatchDelegate } from './node-batch-delegate/node-batch-delegate'

import { OperationResult } from './components/operation-result/operation-result'
import { IListPage } from './components/i-list-page/i-list-page'
import { AddDelegate } from './components/add-delegate/add-delegate'
import { NodeAddSecret } from './node-add-secret/node-add-secret'
import { NodeShutdown } from './node-shutdown/node-shutdown'
import { NodeChangePassword } from './node-change-password/node-change-password'
import { NodeService } from './node.service'
import { NodeInvalid } from './node-invalid/node-invalid'
import { NodeConfig } from './node-config/node-config'
import { NodeDelegateDetail } from './node-delegate-detail/node-delegate-detail'

const routes: Routes = [
  {
    path: '',
    component: NodeComponents,
    children: [
      { path: 'list', component: NodeList },
      { path: 'add/:type', component: NodeAdd },
      { path: 'add-secret', component: NodeAddSecret },
      { path: 'shutdown', component: NodeShutdown },
      { path: 'change-password/:host', component: NodeChangePassword },
      { path: 'detail/:host', component: NodeDetail },
      { path: 'delegate-detail/:host/:address', component: NodeDelegateDetail },
      { path: 'batch-delete', component: NodeBatchDelete },
      { path: 'batch-delegate/:mode', component: NodeBatchDelegate },
      { path: 'node-invalid', component: NodeInvalid },
      { path: 'node-config', component: NodeConfig },
      { path: '**', redirectTo: 'list' },
    ],
  },
]

@NgModule({
  entryComponents: [],
  declarations: [
    NodeComponents,
    NodeList,
    NodeAdd,
    OperationResult,
    IListPage,
    AddDelegate,
    NodeAddSecret,
    NodeShutdown,
    NodeChangePassword,
    NodeDetail,
    NodeDelegateDetail,
    NodeBatchDelete,
    NodeBatchDelegate,
    NodeInvalid,
    NodeConfig
  ],
  imports: [
    CommonModule,
    ComponentsModule,
    PipesModule,
    FormsModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    MatDialogModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatToolbarModule,
    MatTabsModule,
    MatCheckboxModule,
    MatListModule,
    IonicModule,
    RouterModule.forChild(routes),
  ],
  providers: [NodeService],
})
export class NodeRoutingModule {
  constructor() {}
}
