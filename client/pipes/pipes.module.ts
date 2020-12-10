import { NgModule } from "@angular/core";

import { FanyiPipe } from "./fanyi/fanyi";
import { AmountEulerPipe } from "./amount-euler/amount-euler";
import { BytesPipe } from '@pipes/bytes/bytes'

@NgModule({
  declarations: [
    AmountEulerPipe,
    FanyiPipe,
    BytesPipe
  ],
  imports: [],
  exports: [
    AmountEulerPipe,
    FanyiPipe,
    BytesPipe
  ],
})
export class PipesModule {}
