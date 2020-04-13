import { NgModule } from '@angular/core'
import { NodeConfig } from './node-config'
import { RouterModule } from '@angular/router'

@NgModule({
  declarations: [NodeConfig],
  imports: [
    RouterModule.forChild([{ path: '', component: NodeConfig }]),
  ]
})
export class NodeConfigModule {}
