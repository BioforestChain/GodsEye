import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Routes, RouterModule } from '@angular/router'

import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { MatButtonModule } from '@angular/material/button'
import { MatDialogModule } from '@angular/material/dialog'
import { MatInputModule } from '@angular/material/input'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIconModule } from '@angular/material/icon'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { A11yModule } from '@angular/cdk/a11y'
import { IonicModule } from '@ionic/angular'

import { PipesModule } from '@pipes/pipes.module'
import { ComponentsModule } from '@components/components.module'

import { LoginComponents } from './login.components'
import { LoginAccount } from './login-account/login-account'
import { LoginForget } from './login-forget/login-forget'
import { LoginVerify } from './login-verify/login-verify'
import { LoginReset } from './login-reset/login-reset'
import { DBUsers } from '@helpers/db'


const routes: Routes = [
  {
    path: '',
    component: LoginComponents,
    children: [
      { path: 'account', component: LoginAccount },
      { path: 'forget', component: LoginForget },
      { path: 'verify/:email', component: LoginVerify },
      { path: 'reset/:email', component: LoginReset }, // email === null => 修改
      { path: '**', redirectTo: 'account' }
    ],
  },
]

@NgModule({
  entryComponents: [],
  declarations: [LoginComponents, LoginAccount, LoginForget, LoginVerify, LoginReset],
  imports: [
    IonicModule,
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
    A11yModule,
    RouterModule.forChild(routes),
  ],
  providers: [DBUsers],
})
export class TabsRoutingModule {
  constructor() {
  }
}
