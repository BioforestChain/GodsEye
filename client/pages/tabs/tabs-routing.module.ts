import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Routes, RouterModule } from '@angular/router'

import { PipesModule } from '@pipes/pipes.module'
import { ComponentsModule } from '@components/components.module'

import { TabsComponents } from './tabs.components'
import { TabsService } from './tabs.service'

import { MatButtonModule } from '@angular/material/button'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { MatDialogModule } from '@angular/material/dialog'
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'

const routes: Routes = [
  {
    path: '',
    component: TabsComponents,
    children: [
      { path: 'batch-delegate', loadChildren: () => import('./_pages/batch-delegate/batch-delegate.module').then(mod => mod.BatchDelegateModule) },
      { path: 'batch-password', loadChildren: () => import('./_pages/batch-password/batch-password.module').then(mod => mod.BatchPasswordModule) },
      { path: 'godeyes-switch', loadChildren: () => import('./_pages/godeyes-switch/godeyes-switch.module').then(mod => mod.GodeyesSwitchModule) },
      { path: 'node-config', loadChildren: () => import('./_pages/node-config/node-config.module').then(mod => mod.NodeConfigModule) },
      { path: 'developer-password', loadChildren: () => import('./_pages/developer-password/developer-password.module').then(mod => mod.DeveloperPasswordModule) },
      { path: 'download-service', loadChildren: () => import('./_pages/download-service/download-service.module').then(mod => mod.DownloadServiceModule) },
      { path: 'node-manage', loadChildren: () => import('./_pages/node-manage/node-manage.module').then(mod => mod.NodeManageModule) },
      { path: 'node-admin/:ip', loadChildren: () => import('./_pages/node-admin/node-admin.module').then(mod => mod.NodeAdminModule) },
    ],
  },
]

@NgModule({
  entryComponents: [],
  declarations: [TabsComponents],
  imports: [
    CommonModule,
    ComponentsModule,
    PipesModule,
    MatSnackBarModule,
    MatDialogModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    RouterModule.forChild(routes),
  ],
  providers: [TabsService],
  exports: [RouterModule],
})
export class TabsRoutingModule {
  constructor(private tabsService: TabsService) {
  }
}
