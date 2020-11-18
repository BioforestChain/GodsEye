import { Injectable, NgModule } from '@angular/core'
import { Routes, RouterModule, CanActivate, Router, NoPreloading, PreloadAllModules } from '@angular/router'
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { MatDialogModule } from '@angular/material/dialog'
import { MatInputModule } from '@angular/material/input'
import { MatButtonModule } from '@angular/material/button'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { MatIconModule } from '@angular/material/icon'

import { ComponentsModule } from '@components/components.module'
import { PipesModule } from '@pipes/pipes.module'

import { Api } from './app.api'
import { AppService } from './app.service'

import { IonicModule } from '@ionic/angular'
import { SnackBar } from '@helpers/snackbar'
import { Confirm } from '@helpers/confirm'
import { DBNodes, DBServers, DBUsers } from '@helpers/db'
import { Db } from '@helpers/db'
import { DBBase } from '@helpers/db/base'
import { DBUsers } from '@helpers/db/db-users'
import { DBServers } from '@helpers/db/db-servers'
import { DBNodes } from '@helpers/db/db-nodes'
import { DirectiveModule } from '@directives/directive.module'

@Injectable({ providedIn: 'root' })
export class checkLoginMachine implements CanActivate {
  constructor(private router: Router) {}
  canActivate() {
    // 这里拦截路由
    return true
  }
}

const routes: Routes = [
  { path: 'login', loadChildren: () => import('../pages/_login/login.module').then(mod => mod.LoginModule) },
  { path: 'node', loadChildren: () => import('../pages/_node/node.module').then(mod => mod.NodeModule) },
  { path: 'server', loadChildren: () => import('../pages/_server/server.module').then(mod => mod.ServerModule) },
  { path: 'chain', loadChildren: () => import('../pages/_chain/chain.module').then(mod => mod.ChainModule) },
  { path: '**', redirectTo: '/server/list' },
  // {
  //   path: 'login',
  //   component: Login,
  //   canActivate: [checkLoginMachine],
  // },
]

@NgModule({
  declarations: [],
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
    IonicModule,
    DirectiveModule,
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
  ],
  providers: [Api, AppService, DBBase, DBNodes, DBUsers, DBServers, Db, SnackBar, Confirm],
  exports: [RouterModule],
})
export class AppRoutingModule {}
