import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, Output, ViewChild, DoCheck } from '@angular/core'

import './slider-operate.scss'
import Swiper from 'swiper'
import 'swiper/swiper.scss'

@Component({
  selector: 'slider-operate',
  templateUrl: 'slider-operate.html',
})
export class SliderOperate implements AfterViewInit, OnDestroy {
  @Input() set reset(flag) {
    if (flag) {
    }
  }
  @Output() operate: EventEmitter<string> = new EventEmitter()
  @Input() key
  @Input() shouldReset
  @Input() canOperate = true
  @Output() verify = new EventEmitter()
  @Output() change = new EventEmitter()
  // @ViewChild('verifyWarp', { static: true }) verifyWarp
  slideReset() {
    this.swiper.slideReset()
  }
  handleClick(key: string) {
    this.operate.emit(key)
  }
  swiper: Swiper
  constructor() {}

  ngAfterViewInit() {
    const self = this
    const {canOperate}=this
    this.swiper = new Swiper(`.swiper-container[data-key='${this.key}']`, {
      slidesPerView: 'auto',
      allowSlideNext:canOperate,
      allowSlidePrev:canOperate,
      on: {
        touchStart: () => {
          self.change.emit()
        },
      },
    })
  }
  ngOnDestroy() {
    if (this.swiper) {
      this.swiper.destroy(true, true)
    }
  }
}
