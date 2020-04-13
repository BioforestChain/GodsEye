import { Injectable, NgModule } from '@angular/core'
import { Routes, RouterModule, CanActivate, Router, PreloadAllModules } from '@angular/router'
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

import { MatDialogModule } from '@angular/material/dialog'
import { MatInputModule } from '@angular/material/input'
import { MatButtonModule } from '@angular/material/button'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { MatCardModule } from '@angular/material/card'
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'
import { MatIconModule } from '@angular/material/icon'

import { ComponentsModule } from '@components/components.module'
import { PipesModule } from '@pipes/pipes.module'

import { Api } from './app.api'
import { AppService } from './app.service'

import { Login } from '@pages/login/login'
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
  { path: 'tabs', loadChildren: () => import('../pages/tabs/tabs.module').then(mod => mod.TabsModule) },
  { path: 'login', component: Login },
  { path: '**', redirectTo: 'tabs' },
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
  declarations: [Login],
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
    MatProgressSpinnerModule,
    RouterModule.forRoot(routes),
  ],
  providers: [Api, AppService],
  exports: [RouterModule],
})
export class AppRoutingModule {}
