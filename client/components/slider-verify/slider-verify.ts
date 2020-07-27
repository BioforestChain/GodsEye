import { AfterViewInit, Component, ElementRef, EventEmitter, Input, Output, Renderer2, ViewChild } from '@angular/core'

import { isMobile } from '@helpers/utils'
import './slider-verify.scss'

@Component({
  selector: 'slider-verify',
  templateUrl: 'slider-verify.html',
})
export class SliderVerify implements AfterViewInit {
  @Input() width = 303
  @Input() height = 50
  @Input() btnWidth = 48
  @Input() disabled = true
  @Input() set reset(flag) {
    if (flag) {
      this.isVerify = false
      this.initFirstRight()
    }
  }
  @Output() verify = new EventEmitter()
  @ViewChild('verifyWarp', { static: true }) verifyWarp
  public slider
  public sliderBtn
  public moveIng
  public isVerify
  public right
  public firstRight
  public offRight
  public tLeft
  public eventName

  constructor(private render: Renderer2) {
    this.render = render
    // 定义开关
    this.moveIng = false
    this.isVerify = false
    // 按钮初始位置
    this.right = 0
    this.offRight = 0
    const isMobileDevice = isMobile()
    this.eventName = Object.assign({}, this.eventName, {
      start: isMobileDevice ? 'touchstart' : 'mousedown',
      move: isMobileDevice ? 'touchmove' : 'mousemove',
      end: isMobileDevice ? 'touchend' : 'mouseup',
    })
  }

  ngAfterViewInit() {
    const verifyWarp = this.verifyWarp.nativeElement
    this.slider = verifyWarp.querySelector('#slider')
    this.sliderBtn = verifyWarp.querySelector('#slider-btn')
    this.initFirstRight()
    this.render.listen(this.sliderBtn, this.eventName.start, (($event) => this.mouseDown($event)))
    this.render.listen(this.sliderBtn, this.eventName.move, (($event) => this.mouseMove($event)))
    this.render.listen(this.sliderBtn, this.eventName.end, (() => this.mouseUp()))
  }

  stopDefault(e) {
    if (e && e.preventDefault) {
      e.preventDefault()
    } else {
      window.event.returnValue = false
    }
    return false
  }

  mouseDown(e) {
    if (this.disabled) return
    if (!this.isVerify) {
      this.moveIng = true
      const ev = isMobile() ? e.targetTouches[0] : e
      this.tLeft = ev.clientX
    }
  }

  mouseMove(e) {
    if (this.disabled) return
    if (this.moveIng) {
      const ev = isMobile() ? e.targetTouches[0] : e
      const moveX = ev.clientX - this.tLeft
      const largestVal = this.firstRight - this.offRight
      this.right = this.firstRight - moveX
      if (this.right >= largestVal) {
        this.right = largestVal
      } else if (this.right <= 0) {
        this.isVerify = true
        this.moveIng = false
        this.right = 0
        this.verify.emit(true)
      }
      this.stopDefault(e)
    }
  }

  mouseUp() {
    if (this.disabled) return
    if (!this.isVerify) {
      this.initFirstRight()
    }
    this.moveIng = false
  }

  initFirstRight() {
    setTimeout((() => {
      this.firstRight = this.verifyWarp.nativeElement.offsetWidth - (this.btnWidth + this.offRight)
      this.right = this.firstRight
    }))
  }
}
