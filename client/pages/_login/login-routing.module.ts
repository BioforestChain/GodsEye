import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { Routes, RouterModule } from '@angular/router'

import { PipesModule } from '@pipes/pipes.module'
import { ComponentsModule } from '@components/components.module'

import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { MatButtonModule } from '@angular/material/button'
import { MatDialogModule } from '@angular/material/dialog'
import { MatInputModule } from '@angular/material/input'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIconModule } from '@angular/material/icon'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { IonicModule } from '@ionic/angular'


import { LoginComponents } from './login.components'
import { LoginAccount } from './login-account/login-account'
import { LoginForget } from './login-forget/login-forget'
import { LoginVerify } from './login-verify/login-verify'
import { LoginReset } from './login-reset/login-reset'


const routes: Routes = [
  {
    path: '',
    component: LoginComponents,
    children: [
      { path: 'account', component: LoginAccount },
      { path: 'forget', component: LoginForget },
      { path: 'verify/:email', component: LoginVerify },
      { path: 'reset/:flag', component: LoginReset },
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
    RouterModule.forChild(routes),
  ],
  providers: [],
})
export class TabsRoutingModule {
  constructor() {
  }
}
