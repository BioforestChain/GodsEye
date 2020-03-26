import { Injectable, NgModule } from '@angular/core'
import { Routes, RouterModule, CanActivate, Router } from '@angular/router'
import { PipesModule } from '@pipes/pipes.module'

import { ComponentsModule } from '@components/components.module'
import { Login } from '@pages/login/login'
import { Index } from '@pages/index/index'

import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { MatDialogModule } from '@angular/material/dialog'
import { MatInputModule } from '@angular/material/input'
import { MatButtonModule } from '@angular/material/button'
import { MatFormFieldModule } from '@angular/material/form-field'
import { Api } from './app.api'
import { AppService } from './app.service'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { CommonModule } from '@angular/common'
import { MatCardModule } from '@angular/material/card'
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'
import { MatIconModule } from '@angular/material/icon'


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
  { path: 'index', component: Index },
  { path: 'login', component: Login },
  { path: '**', redirectTo: 'index' },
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
  declarations: [Index, Login],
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
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    RouterModule.forRoot(routes),
  ],
  providers: [Api, AppService],
  exports: [RouterModule],
})
export class AppRoutingModule {}
