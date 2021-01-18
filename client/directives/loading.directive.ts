import { Directive, ElementRef, HostBinding, HostListener, Input } from '@angular/core'

@Directive({ selector: '[appLoading]' })
export class LoadingDirective {
  @Input() backDrop = true
  @Input() useInContent = false
  _loading = false
  get loading() {
    return this._loading
  }
  @Input('appLoading') set loading(v: boolean) {
    this._loading = v
    if (v) {
      const el = this.el.nativeElement as HTMLElement
      this.insertedDom = document.createElement('div')
      this.insertedDom.classList.add('loading-mask')
      if (!this.backDrop) {
        this.insertedDom.classList.add('loading-mask-no-backdrop')
      }
      if (this.useInContent) {
        this.insertedDom.classList.add('loading-mask--fixed')
      }
      this.insertedDom.innerHTML = `
        <svg class="circle" viewBox="25 25 50 50">
            <circle class="path" cx="50" cy="50" r="20" fill="none"></circle>
        </svg>
      `
      this.applyParentRelative = true
      el.append(this.insertedDom)
    } else {
      if (this.insertedDom) {
        const el = this.el.nativeElement as HTMLElement
        el.removeChild(this.insertedDom)
        this.applyParentRelative = false
      }
    }
  }
  insertedDom: HTMLDivElement
  @HostBinding('class.loading-parent--relative') applyParentRelative = false
  @HostListener('wheel', ['$event'])
  onWheel(e: WheelEvent) {
    if (this.loading && this.useInContent) {
      e.preventDefault()
    }
  }

  constructor(private el: ElementRef) {}
}
