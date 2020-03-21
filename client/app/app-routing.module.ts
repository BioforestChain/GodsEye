import { Injectable, NgModule } from '@angular/core'
import { Routes, RouterModule, CanActivate, Router } from '@angular/router'
import { PipesModule } from '@pipes/pipes.module'

import { ComponentsModule } from '@components/components.module'
import { Login } from '@pages/login/login'
import { Index } from '@pages/index'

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
  // { path: '', redirectTo: 'index', pathMatch: 'full' },
  { path: '', component: Index },
  { path: 'login', component: Login },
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
    ComponentsModule,
    PipesModule,
    RouterModule.forRoot(routes),
  ],
  providers: [],
  exports: [RouterModule],
})
export class AppRoutingModule {}
