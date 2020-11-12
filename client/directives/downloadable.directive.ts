import { Directive, ElementRef, HostListener, Input } from '@angular/core'
import { SnackBar } from '@helpers/snackbar'
import { Confirm } from '@helpers/confirm'
import { downloadFile } from '@helpers/content-downloader'

@Directive({
  selector: '[appDownloadable]',
})
export class DownloadableDirective {
  url

  constructor(private el: ElementRef, private snackBar: SnackBar, private confirm: Confirm) {
    this.url = (el.nativeElement as HTMLAnchorElement).href
  }

  @HostListener('click', ['$event'])
  async onClick(e) {
    const idx = this.url.lastIndexOf('/')
    const name = this.url.substring(idx + 1)
    console.log(`downloading ${this.url}, save to ${name}`)
    if (window['cordova']) {
      e.preventDefault()
      const file = await downloadFile(this.url, name)
      this.confirm.open({
        type: 'regular',
        btn2: '确定',
        title: '文件下载',
        content: `${name}下载成功，已保存至根目录`,
      })
    }
  }
}
