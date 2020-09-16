import { Component, ViewChild } from '@angular/core'
import './node-da-assets-number.scss'
import { LoadingController, NavController, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService } from '@app/app.service'
import { NodeService } from '@pages/_node/node.service'
import { Confirm } from '@helpers/confirm'
import { AmountEulerPipe } from '@pipes/amount-euler/amount-euler'
import * as ExportExcel from 'js-export-excel'

@Component({
  selector: 'node-da-assets-number',
  templateUrl: 'node-da-assets-number.html',
})
export class NodeDaAssetsNumber implements ViewWillEnter, ViewWillLeave {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    address: new FormControl('', [Validators.required]),
    startHeight: new FormControl(),
    endHeight: new FormControl(),
    rewards: new FormControl(1),
  })
  step: 1 | 2 = 1
  data = [
    { index: 1, address: '12345678912345678912345678912', addressType: 1, blockReward: '111111111', voteRewards: '2222222222', assets: '111111111111' },
    { index: 1, address: '12345678912345678912345678912', addressType: 1, blockReward: '111111111', voteRewards: '2222222222', assets: '111111111111' },
    { index: 1, address: '12345678912345678912345678912', addressType: 1, blockReward: '111111111', voteRewards: '2222222222', assets: '111111111111' },
    { index: 1, address: '12345678912345678912345678912', addressType: 1, blockReward: '111111111', voteRewards: '2222222222', assets: '111111111111' },
    { index: 1, address: '12345678912345678912345678912', addressType: 1, blockReward: '111111111', voteRewards: '2222222222', assets: '111111111111' },
  ]
  dataSource
  displayColumn
  constructor(
    private api: Api,
    private snackBar: SnackBar,
    private nav: NavController,
    private nodeService: NodeService,
    private confirm: Confirm,
    private appService: AppService,
    private loadingController: LoadingController
  ) {
  }
  magic = this.appService.getChainInfo().magic
  @asyncLoadingGenerator()
  ionViewWillEnter() {
  }
  ionViewWillLeave() {
  }
  @asyncLoadingGenerator()
  exportExcel() {
    const excel = new ExportExcel({
      filename: '奖励明细',
      datas: [{
        sheetData: this.data,
        sheetFilter: this.dataSource.map(item => item.index)
      }]
    })
    excel.saveExcel()
  }
  transposition() {
    // 在这里处理数据，处理成网页上直接展示的；index为表名，aa为字段名
    this.dataSource = [
      { index: '地址', aa: 'address' },
      { index: '高度', aa: 'height'  },
      { index: 'assets', aa: 'assets'  },
      { index: 'voteAward', aa: 'voteAward'  },
      { index: 'forgeAward', aa: 'forgeAward'  },
      { index: 'isDelegate', aa: 'isDelegate'  },
      { index: 'accountStatus', aa: 'accountStatus'  },
    ]
    this.displayColumn = ['index']

    this.data.forEach((item, index) => {
      this.displayColumn.push((index + 1).toString())
      this.dataSource.forEach((item2, index2) => {
        const key = this.dataSource[index2]['index']
        switch(key) {
          case 'assets': this.dataSource[index2][index + 1] = Object.keys(item[key]).map(k => `${k}: ${AmountEulerPipe.transform(item[key][k])}`).join('\n'); break;
          case 'voteAward':
          case 'forgeAward': this.dataSource[index2][index + 1] = AmountEulerPipe.transform(item[this.dataSource[index2]['aa']]); break;
          case 'isDelegate': this.dataSource[index2][index + 1] = item[this.dataSource[index2]['aa']] === true ? '是' : '否'; break;
          default: this.dataSource[index2][index + 1] = item[this.dataSource[index2]['aa']]
        }
      })
    })
  }
  @asyncLoadingGenerator()
  async submit() {
    if (this.form.status === 'INVALID') return
    const value = this.form.value
    const res = await this.api.daAssets({ magic: this.magic, ...value })
    if (res.code === 0) {
      this.data = res.data
      this.transposition()
    } else {
      this.snackBar.error(`r_${res.code}`)
    }
    this.step = 2
  }
  back() {
    if (this.step === 2) {
      this.step = 1
    } else {
      this.nav.back()
    }
  }
}
