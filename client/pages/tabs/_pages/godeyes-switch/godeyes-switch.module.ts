import { NgModule } from '@angular/core'
import { RouterModule } from '@angular/router'
import { GodeyesSwitch } from './godeyes-switch'
import { MatButtonModule } from '@angular/material/button'
import { MatDialogModule } from '@angular/material/dialog'
import { MatSnackBarModule } from '@angular/material/snack-bar'

@NgModule({
  declarations: [GodeyesSwitch],
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatSnackBarModule,
    RouterModule.forChild([{ path: '', component: GodeyesSwitch }]),
  ]
})
export class GodeyesSwitchModule {}
