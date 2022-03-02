import { Component, Input } from '@angular/core'
import { ModalController } from '@ionic/angular'

@Component({
  selector: 'result-page',
  templateUrl: 'result-page.html',
})
export class ResultPage {
  @Input() public result
  get title() {
    switch (this.type) {
      case 1:
        return '绑定完成'
      case 2:
        return '更新完成'
    }
    return '结果页'
  }

  step: 1 | 2 = 1
  @Input() type = 1 // 1 身份绑定结果   2 更新服务升级结果
  upgradeServiceTypes = ['最新版本', '开始升级', '升级中', '升级错误']
  constructor(private modal: ModalController) {}
  back() {
    this.modal.dismiss()
  }
}
