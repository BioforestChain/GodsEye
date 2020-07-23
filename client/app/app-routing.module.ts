import { Injectable, NgModule } from '@angular/core'
import { Routes, RouterModule, CanActivate, Router, PreloadAllModules } from '@angular/router'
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

import { AddServer } from '@pages/add-server/add-server'

import { IonicModule } from '@ionic/angular'
import { ServerService } from '@app/server.service'
import { SnackBar } from '@helpers/snackbar'
import { Confirm } from '@helpers/confirm'

@Injectable({ providedIn: 'root' })
export class checkLoginMachine implements CanActivate {
  constructor(private router: Router) {}
  canActivate() {
    // 这里拦截路由
    return true
  }
}

const routes: Routes = [
  { path: 'add-server/:mode', component: AddServer },
  { path: 'login', loadChildren: () => import('../pages/_login/login.module').then(mod => mod.LoginModule) },
  { path: 'nodes', loadChildren: () => import('../pages/_nodes/nodes.module').then(mod => mod.NodesModule) },
  { path: 'server', loadChildren: () => import('../pages/server/server.module').then(mod => mod.ServerModule) },
  { path: '**', redirectTo: 'add-server/bind' },
  // {
  //   path: 'login',
  //   component: Login,
  //   canActivate: [checkLoginMachine],
  // },

]

@NgModule({
  declarations: [AddServer],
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
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
  ],
  providers: [Api, AppService,ServerService,SnackBar,Confirm],
  exports: [RouterModule],
})
export class AppRoutingModule {}
