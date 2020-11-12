import { NgModule } from "@angular/core";
import { InputIntegerDirective } from './input-integer.directive'
import { HintDirective } from './hint.directive'
import { DownloadableDirective } from './downloadable.directive'


@NgModule({
  declarations: [
    InputIntegerDirective,
    HintDirective,
    DownloadableDirective
  ],
  imports: [],
  exports: [
    InputIntegerDirective,
    HintDirective,
    DownloadableDirective
  ],
})
export class DirectiveModule {}
