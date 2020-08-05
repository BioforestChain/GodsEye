import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core'

import './slider-operate.scss'
import Swiper from 'swiper'
import 'swiper/css/swiper.css'
@Component({
  selector: 'slider-operate',
  templateUrl: 'slider-operate.html',
})
export class SliderOperate implements AfterViewInit, OnDestroy {
  @Input() set reset(flag) {
    if (flag) {

    }
  }
  @Input() operate
  @Input() key
  @Output() verify = new EventEmitter()
  // @ViewChild('verifyWarp', { static: true }) verifyWarp

  swiper
  constructor() {
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.swiper = new Swiper('.swiper-container', {
        slidesPerView: 'auto',
      })
    }, 500)
  }
  ngOnDestroy() {

  }
}
