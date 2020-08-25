import { NgModule } from "@angular/core";

import { FanyiPipe } from "./fanyi/fanyi";
import { AmountEulerPipe } from "./amount-euler/amount-euler";
import { DateFormatPipe } from './date-format/date-format'

@NgModule({
  declarations: [
    AmountEulerPipe,
    FanyiPipe,
    DateFormatPipe
  ],
  imports: [],
  exports: [
    AmountEulerPipe,
    FanyiPipe,
    DateFormatPipe,
  ],
})
export class PipesModule {}
