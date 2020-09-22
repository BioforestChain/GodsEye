import { Directive, ElementRef, HostListener, Input } from '@angular/core'
import { downloadFile } from './content-downloader'
import { SnackBar } from './snackbar'
@Directive({
  selector: '[appDownloadable]',
})
export class DownloadableDirective {
  url
  constructor(private el: ElementRef, private snackBar: SnackBar) {
    this.url = (el.nativeElement as HTMLAnchorElement).href
  }
  @HostListener('click', ['$event'])
  async onClick(e) {
    const idx = this.url.lastIndexOf('/')
    const name = this.url.substring(idx + 1)
    console.log(`downloading ${this.url}, save to ${name}`)
    if (window.hasOwnProperty('cordova')) {
      e.preventDefault()
      const file = await downloadFile(this.url, name)
      this.snackBar.success('已保存至Download目录')
    }
  }
}
