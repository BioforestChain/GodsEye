import { NgModule } from "@angular/core";

import { FanyiPipe } from "./fanyi/fanyi";
import { AmountEulerPipe } from "./amount-euler/amount-euler";

@NgModule({
  declarations: [
    AmountEulerPipe,
    FanyiPipe,
  ],
  imports: [],
  exports: [
    AmountEulerPipe,
    FanyiPipe,
  ],
})
export class PipesModule {}
