import Swiper from 'swiper'
import { Injectable } from '@angular/core'
@Injectable()
export class SwiperManager {
  key
  init(key) {
    this.key=key
  }
  swipers = new Map<string, Swiper>()
  lastSwiper: Swiper
  removeSwiper(key:string){
    this.lastSwiper.destroy(true, true)
    this.swipers.delete(key)
    this.lastSwiper = null
  }
  setupSwipers(list,canOperate) {
    for (const x of list) {
      const swiper = new Swiper(`.swiper-container[data-key='${x[this.key]}']`, {
        slidesPerView: 'auto',
        allowSlideNext: canOperate,
        allowSlidePrev: canOperate,
        on: {
          reachEnd: () => {
            if (this.lastSwiper) {
              const lastKey = this.lastSwiper.el.dataset['key']
              if (lastKey !== swiper.el.dataset['key']) {
                this.lastSwiper.slideReset()
              }
            }
            this.lastSwiper = swiper
          },
        },
      })
      
      this.swipers.set(x[this.key], swiper)
    }
  }
  destroySwipers() {
    if (this.swipers) {
      this.swipers.forEach(x => {
        if (x) {
          x.destroy(true, true)
        }
      })
      this.swipers.clear()
    }
    if (this.lastSwiper) {
      this.lastSwiper.destroy(true, true)
      this.lastSwiper = null
    }
  }
}
