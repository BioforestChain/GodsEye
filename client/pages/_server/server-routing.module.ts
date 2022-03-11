import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Routes, RouterModule } from '@angular/router'

import { PipesModule } from '@pipes/pipes.module'
import { ComponentsModule } from '@components/components.module'
import { DirectiveModule } from '@directives/directive.module'

import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { MatButtonModule } from '@angular/material/button'
import { MatDialogModule } from '@angular/material/dialog'
import { MatInputModule } from '@angular/material/input'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIconModule } from '@angular/material/icon'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { MatToolbarModule } from '@angular/material/toolbar'
import { MatCheckboxModule } from '@angular/material/checkbox'
import { MatListModule } from '@angular/material/list'
import { MatSidenavModule } from '@angular/material/sidenav'
import { A11yModule } from '@angular/cdk/a11y'
import { IonicModule } from '@ionic/angular'

import { ServerComponents } from './server.components'
import { ServerList } from './server-list/server-list'
import { ServerAdd } from './server-add/server-add'
import { ServerAccountChainBind } from './server-account-chain-bind/server-account-chain-bind'

import { ServerShutdown } from './server-shutdown/server-shutdown'
import { ServerAccountManage } from './server-account-manage/server-account-manage'
import { ServerAccountDetail } from './server-account-detail/server-account-detail'
import { ServerAccountAdd } from './server-account-add/server-account-add'
import { ServerManage } from './server-manage/server-manage'
import { MailServerManage } from './mail-server-manage/mail-server-manage'
import { AuthorizationManagement } from './authorization-management/authorization-management'
import { AuthorizationKeySetting } from './authorization-key-setting/authorization-key-setting'

import { LoginAccount } from './login-account/login-account'
import { LoginForget } from './login-forget/login-forget'
import { LoginReset } from './login-reset/login-reset'
import { LoginVerify } from './login-verify/login-verify'

import { ChainAdd } from './chain-add/chain-add'
import { ChainAdminManage } from './chain-admin-manage/chain-admin-manage'
import { ChainList } from './chain-list/chain-list'
import { ChainListLeft } from './chain-list/chain-list-left/chain-list-left'
import { NoticeManagement } from './notice-management/notice-management'
import { ServerPermissionManage } from './server-permission-manage/server-permission-manage'

const routes: Routes = [
  {
    path: '',
    component: ServerComponents,
    children: [
      { path: 'list', component: ServerList },
      { path: 'add/:mode', component: ServerAdd },
      { path: 'manage', component: ServerManage },
      { path: 'mail-server-manage', component: MailServerManage },
      { path: 'shutdown', component: ServerShutdown },
      { path: 'account-manage', component: ServerAccountManage },
      { path: 'account-detail/:email', component: ServerAccountDetail },
      { path: 'account-add', component: ServerAccountAdd },
      { path: 'account-chain-bind/:email/:from', component: ServerAccountChainBind },
      { path: 'authorization-management', component: AuthorizationManagement },
      { path: 'authorization-key-setting', component: AuthorizationKeySetting },
      // login
      { path: 'login-account', component: LoginAccount },
      { path: 'login-forget', component: LoginForget },
      { path: 'login-verify/:email', component: LoginVerify },
      { path: 'login-reset/:email', component: LoginReset }, // email === null => 修改
      // chain
      { path: 'chain-list', component: ChainList },
      { path: 'chain-add', component: ChainAdd },
      { path: 'chain-admin-manage/:gensisBlockSignature', component: ChainAdminManage },
      // notice
      { path: 'notice-management', component: NoticeManagement },

      { path: 'permission-manage', component: ServerPermissionManage },
      { path: '**', redirectTo: 'list' },
    ],
  },
]

@NgModule({
  entryComponents: [ChainListLeft],
  declarations: [
    ServerComponents,
    ServerList,
    ServerAdd,
    ServerManage,
    MailServerManage,
    ServerShutdown,
    ServerAccountAdd,
    ServerAccountDetail,
    ServerAccountManage,
    ServerAccountChainBind,
    AuthorizationManagement,
    AuthorizationKeySetting,
    // login components
    LoginAccount,
    LoginForget,
    LoginVerify,
    LoginReset,
    // chain components
    ChainList,
    ChainAdd,
    ChainAdminManage,
    ChainListLeft,
    // notice
    NoticeManagement,

    // Permission management
    ServerPermissionManage,
  ],
  imports: [
    IonicModule,
    CommonModule,
    ComponentsModule,
    PipesModule,
    FormsModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    MatCheckboxModule,
    MatDialogModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatToolbarModule,
    MatListModule,
    A11yModule,
    MatSidenavModule,
    RouterModule.forChild(routes),
    DirectiveModule,
  ],
  providers: [],
})
export class ServerRoutingModule {
  constructor() {}
}
