import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Routes, RouterModule } from '@angular/router'
import { IonicModule } from '@ionic/angular'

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
import { ClipboardModule, Clipboard } from '@angular/cdk/clipboard'
import { MatTableModule } from '@angular/material/table'
import { MatRippleModule } from '@angular/material/core'
import { MatChipsModule } from '@angular/material/chips'

import { PipesModule } from '@pipes/pipes.module'
import { DirectiveModule } from '@directives/directive.module'
import { ComponentsModule } from '@components/components.module'

import { NodeUpdateHelper } from './node-update-helper'
import { NodeDaQueryTransactionDetail } from './node-da-query-transaction/node-da-query-transaction-detail/node-da-query-transaction-detail'
import { NodeListComponent } from './node-list/node-list.component'
import { NodeComponents } from './components/node.components'

import { NodeComponent } from './node.component'
import { NodeList } from './node-list/node-list'
import { NodeAdd } from './node-add/node-add'
import { NodeDetail } from './node-detail/node-detail'
import { NodeBatchDelete } from './node-batch-delete/node-batch-delete'
import { NodeShutdown } from './node-shutdown/node-shutdown'
import { NodeRestart } from './node-restart/node-restart'
import { NodeChangePassword } from './node-change-password/node-change-password'
import { NodeService } from './node.service'
import { NodeInvalid } from './node-invalid/node-invalid'
import { NodeConfig } from './node-config/node-config'
import { NodeIdentityDetail } from './node-identity-detail/node-identity-detail'
import { NodeConfigDisk } from './node-config-disk/node-config-disk'
import { NodeVersionDetail } from './node-version-detail/node-version-detail'
import { MatProgressBarModule } from '@angular/material/progress-bar'
import { NodeDaAssetsNumber } from './node-da-assets-number/node-da-assets-number'
import { NodeDaMissBlock } from './node-da-miss-block/node-da-miss-block'
import { NodeDaQueryReward } from './node-da-query-reward/node-da-query-reward'
import { NodeDaQueryTransaction } from './node-da-query-transaction/node-da-query-transaction'
import { NodeDaRewardDetail } from './node-da-reward-detail/node-da-reward-detail'
import { NodeUpdate } from './node-update/node-update'
import { NodeIdentity } from './node-identity/node-identity'
import { NodeIdentityAll } from './node-identity-all/node-identity-all'
import { NodeIdentityAdd } from './node-identity-add/node-identity-add'
import { NodeIdentityAssociate } from './node-identity-associate/node-identity-associate'
import { NodeSchedule } from './node-schedule/node-schedule'
import { NodeScheduleAdd } from './node-schedule-add/node-schedule-add'
import { NodeScheduleLog } from './node-schedule-log/node-schedule-log'
import { NodeStatReward } from './node-stat-reward/node-stat-reward'
import { NodeStatRealtimeStatus } from './node-stat-realtime-status/node-stat-realtime-status'
import { NodeStatAlert } from './node-stat-alert/node-stat-alert'
import { NodeStatService } from './node-stat.service'
import { NodeUpdateService } from './node-update-service/node-update-service'

const routes: Routes = [
  {
    path: '',
    component: NodeComponent,
    children: [
      { path: 'list', component: NodeList },
      { path: 'add/:type', component: NodeAdd },
      { path: 'shutdown', component: NodeShutdown },
      { path: 'restart', component: NodeRestart },
      { path: 'change-password/:id', component: NodeChangePassword },
      { path: 'detail/:id', component: NodeDetail },
      { path: 'identity-detail/:id/:address', component: NodeIdentityDetail },
      { path: 'batch-delete', component: NodeBatchDelete },
      { path: 'identity-add', component: NodeIdentityAdd },
      { path: 'node-invalid', component: NodeInvalid },
      { path: 'node-config/:id', component: NodeConfig },
      { path: 'node-config-disk/:id', component: NodeConfigDisk },
      { path: 'node-version-detail/:mode/:version/:os/:use', component: NodeVersionDetail },
      { path: 'da-query-reward/:type', component: NodeDaQueryReward },
      { path: 'da-assets-number/:type', component: NodeDaAssetsNumber },
      { path: 'da-miss-block/:type', component: NodeDaMissBlock },
      { path: 'da-query-transaction/:type', component: NodeDaQueryTransaction },
      { path: 'da-reward-detail/:type', component: NodeDaRewardDetail },
      { path: 'update', component: NodeUpdate },
      { path: 'update-service', component: NodeUpdateService },
      { path: 'identity/:id', component: NodeIdentity },
      { path: 'identity-all', component: NodeIdentityAll },
      { path: 'identity-associate/:from', component: NodeIdentityAssociate },
      { path: 'schedule', component: NodeSchedule },
      { path: 'schedule-add/:mode/:groupId', component: NodeScheduleAdd },
      { path: 'schedule-log/:groupId', component: NodeScheduleLog },
      { path: 'stat-reward', component: NodeStatReward },
      { path: 'stat-realtime-status', component: NodeStatRealtimeStatus },
      { path: 'stat-alert/:type', component: NodeStatAlert },
      { path: '**', redirectTo: 'list' },
    ],
  },
]

@NgModule({
  entryComponents: [...NodeComponents, ...NodeListComponent, NodeDaQueryTransactionDetail],
  declarations: [
    NodeComponent,
    NodeList,
    NodeAdd,
    NodeShutdown,
    NodeRestart,
    NodeChangePassword,
    NodeDetail,
    NodeBatchDelete,
    NodeInvalid,
    NodeConfig,
    NodeIdentityDetail,
    NodeConfigDisk,
    NodeVersionDetail,
    NodeDaAssetsNumber,
    NodeDaMissBlock,
    NodeDaQueryReward,
    NodeDaQueryTransaction,
    NodeDaRewardDetail,
    NodeUpdate,
    NodeUpdateService,
    NodeIdentity,
    NodeIdentityAll,
    NodeDaQueryTransactionDetail,
    NodeIdentityAdd,
    NodeIdentityAssociate,
    NodeSchedule,
    NodeScheduleAdd,
    NodeScheduleLog,
    NodeStatReward,
    NodeStatRealtimeStatus,
    NodeStatAlert,
    ...NodeComponents,
    ...NodeListComponent,
  ],
  imports: [
    IonicModule,
    CommonModule,
    ComponentsModule,
    PipesModule,
    DirectiveModule,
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
    MatProgressBarModule,
    MatRippleModule,
    MatTableModule,
    MatChipsModule,
    ClipboardModule,
    RouterModule.forChild(routes),
  ],
  providers: [NodeService, NodeStatService, NodeUpdateHelper, Clipboard],
})
export class NodeRoutingModule {
  constructor() {}
}
