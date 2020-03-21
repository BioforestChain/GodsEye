import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { PipesModule } from '@pipes/pipes.module'
import { TranslateModule } from '@ngx-translate/core'


import { RouterModule } from '@angular/router'

@NgModule({
  declarations: [],
  imports: [PipesModule, CommonModule, TranslateModule, RouterModule],
  exports: [],
})
export class ComponentsModule {}
