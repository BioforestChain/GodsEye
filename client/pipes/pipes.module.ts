import { NgModule } from "@angular/core";

import { FanyiPipe } from "./fanyi/fanyi";
import { AmountEulerPipe } from "./amount-euler/amount-euler";
import { DateFormatPipe } from './date-format/date-format'
import { BytesPipe } from '@pipes/bytes/bytes'

@NgModule({
  declarations: [
    AmountEulerPipe,
    FanyiPipe,
    DateFormatPipe,
    BytesPipe
  ],
  imports: [],
  exports: [
    AmountEulerPipe,
    FanyiPipe,
    DateFormatPipe,
    BytesPipe
  ],
})
export class PipesModule {}
