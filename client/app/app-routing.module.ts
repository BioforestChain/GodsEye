import { Injectable, NgModule } from '@angular/core'
import { Routes, RouterModule, CanActivate, Router, PreloadAllModules } from '@angular/router'
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { MatDialogModule } from '@angular/material/dialog'
import { MatInputModule } from '@angular/material/input'
import { MatButtonModule } from '@angular/material/button'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'
import { MatIconModule } from '@angular/material/icon'

import { ComponentsModule } from '@components/components.module'
import { PipesModule } from '@pipes/pipes.module'

import { Api } from './app.api'
import { AppService } from './app.service'

import { AddServer } from '@pages/add-server/add-server'

import { IonicModule } from '@ionic/angular'
import { ServerService } from '@app/server.service'
import { Snackbar } from '@components/snackbar/snackbar'

// Material 组件

@Injectable({ providedIn: 'root' })
export class checkLoginMachine implements CanActivate {
  constructor(private router: Router) {}
  canActivate() {
    // 这里拦截路由
    return true
  }
}

const routes: Routes = [
  // { path: 'tabs', loadChildren: () => import('../pages/tabs/tabs.module').then(mod => mod.TabsModule) },
  { path: 'add-server/:mode', component: AddServer },
  { path: 'login', loadChildren: () => import('../pages/_login/login.module').then(mod => mod.LoginModule) },
  { path: '**', redirectTo: 'add-server/bind' },
  // {
  //   path: 'login',
  //   component: Login,
  //   // canActivate: [checkLoginMachine],
  // },
  // 懒加载
  // {
  //   path: 'xxx',
  //   canActivate: [checkLoginMachine],
  //   loadChildren: () => import('../pages/xxx.module').then(mod => mod.xxx),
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
    RouterModule.forRoot(routes),
  ],
  providers: [Api, AppService,ServerService,Snackbar],
  exports: [RouterModule],
})
export class AppRoutingModule {}
