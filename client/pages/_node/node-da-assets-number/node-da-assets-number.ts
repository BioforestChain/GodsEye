import { Component, ViewChild } from '@angular/core'
import './node-da-assets-number.scss'
import { LoadingController, NavController, ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { FormControl, FormGroup, FormGroupDirective, Validators } from '@angular/forms'
import { asyncLoadingGenerator } from '@helpers/decorators'

enum columnEnum {
  address,
  addressType,
  blockReward,
  voteRewards,
  assets
}

@Component({
  selector: 'node-da-assets-number',
  templateUrl: 'node-da-assets-number.html',
})
export class NodeDaAssetsNumber implements ViewWillEnter, ViewWillLeave {
  @ViewChild(FormGroupDirective) formDirective
  form = new FormGroup({
    address: new FormControl('', [Validators.required]),
    maxHeight: new FormControl(),
    minHeight: new FormControl(),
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
  dataSource: any[] = [
    { ['index']: 'address' },
    { ['index']: 'addressType' },
    { ['index']: 'blockReward' },
    { ['index']: 'voteRewards' },
    { ['index']: 'assets' },
  ]

  displayColumn = ['index']
  constructor(
    private nav: NavController,
    private loadingController: LoadingController
  ) {
  }
  @asyncLoadingGenerator()
  ionViewWillEnter() {
    this.transposition(this.data)
  }
  ionViewWillLeave() {
  }
  @asyncLoadingGenerator()
  exportExcel() {

  }
  transposition(data) {
    data.forEach((item, index) => {
      this.displayColumn.push((index + 1).toString())
      this.dataSource[0][index + 1] = item.address.toString()
      this.dataSource[1][index + 1] = item.addressType.toString()
      this.dataSource[2][index + 1] = item.blockReward.toString()
      this.dataSource[3][index + 1] = item.voteRewards.toString()
      this.dataSource[4][index + 1] = item.assets.toString()
    })
    console.log(this.displayColumn)
    console.log(this.dataSource)
  }
  @asyncLoadingGenerator()
  submit() {
    // this.transposition(this.data)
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
