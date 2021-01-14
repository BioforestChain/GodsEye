import { NgModule } from "@angular/core";
import { InputIntegerDirective } from './input-integer.directive'
import { HintDirective } from './hint.directive'
import { DownloadableDirective } from './downloadable.directive'
import { LoadingDirective } from "./loading.directive";


@NgModule({
  declarations: [
    InputIntegerDirective,
    HintDirective,
    DownloadableDirective,
    LoadingDirective
  ],
  imports: [],
  exports: [
    InputIntegerDirective,
    HintDirective,
    DownloadableDirective,
    LoadingDirective
  ],
})
export class DirectiveModule {}
