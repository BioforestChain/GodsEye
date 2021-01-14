import { Directive, ElementRef, Input } from '@angular/core'

@Directive({ selector: '[appLoading]' })
export class LoadingDirective {
  @Input() backDrop = true
  _loading = false
  get loading() {
    return this._loading
  }
  @Input('appLoading') set loading(v: boolean) {
    this._loading = v
    if (v) {
      const el = this.el.nativeElement as HTMLElement
      console.log(`creating mask`)
      this.insertedDom = document.createElement('div')
      this.insertedDom.classList.add('loading-mask')
      if (!this.backDrop) {
        this.insertedDom.classList.add('loading-mask-no-backdrop')
      }
      this.insertedDom.innerHTML = `
        <svg class="circle" viewBox="25 25 50 50">
            <circle class="path" cx="50" cy="50" r="20" fill="none"></circle>
        </svg>
      `
      el.classList.add('loading-parent--relative')
      el.append(this.insertedDom)
    } else {
      if (this.insertedDom) {
        const el = this.el.nativeElement as HTMLElement
        el.removeChild(this.insertedDom)
        el.classList.remove('loading-parent--relative')
      }
    }
  }
  insertedDom: HTMLDivElement
  constructor(private el: ElementRef) {}
}
