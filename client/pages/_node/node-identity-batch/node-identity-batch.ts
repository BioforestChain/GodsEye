import { Component, ViewChild } from '@angular/core'

import './node-identity-batch.scss'
import { Api } from '@app/app.api'
import { SnackBar } from '@helpers/snackbar'
import { AppService, ChainInfo } from '@app/app.service'
import { LoadingController, ViewDidEnter, ViewWillEnter, ViewWillLeave, NavController } from '@ionic/angular'
import { asyncLoadingGenerator } from '@helpers/decorators'
import { NodeService } from '../node.service'
import { FILE_SIZE_LIMIT, NODE_LIST_TYPE } from '@helpers/constants'
import { getAddressFromSecret, hwKeyInterceptor } from '@helpers/utils'
import { mapp2pProtocolHelper } from '@helpers/mapp2p-protocol'
import { enterLeaveAnimation } from '@helpers/animations'

@Component({
  selector: 'node-identity-batch',
  templateUrl: 'node-identity-batch.html',
  animations:[enterLeaveAnimation]
})
export class NodeIdentityBatch implements ViewWillEnter, ViewWillLeave {
  @ViewChild('selectionList') selectionList
  @ViewChild('nodeInput') nodeInput

  selectedList: string[]
  nodeList
  result
  nodeListSub
  step: 1 | 2 | 3 | 4 = 1
  userInfo = this.appService.getUserInfo()

  constructor(
    private api: Api,
    private snackBar: SnackBar,
    public nav: NavController,
    private appService: AppService,
    private nodeService: NodeService,
    private loadingController: LoadingController
  ) {}
  get viewResultListPage(){
    return this.step===4
  }
  @asyncLoadingGenerator()
  async ionViewWillEnter() {
    hwKeyInterceptor.setOnBackButtonEventHandler(this.back.bind(this))
    this.nodeListSub = this.nodeService.nodeListObservable.subscribe(nodeList => {
      this.nodeList = nodeList.filter(item => {
        return (
          item.status === NODE_LIST_TYPE.OPEN &&
          item.bindIdentityStatus === NODE_LIST_TYPE.NOT_BIND_IDENTITY &&
          item.identityStatus === NODE_LIST_TYPE.NOT_IDENTITY &&
          item.creator === this.userInfo.uid
        )
      })
    })
  }

  handleFileChange(f) {
    if (!f) {
      return
    }
    this.file = f
    this.errorMessage = null
    if (this.file && this.file.size > FILE_SIZE_LIMIT) {
      this.errorMessage = 'fileSizeExceed'
    }
  }

  ionViewWillLeave() {
    hwKeyInterceptor.setOnBackButtonEventHandler(null)
    if (this.nodeInput) {
      this.nodeInput.nativeElement.onchange = null
      this.nodeInput.nativeElement.value = ''
    }
    this.step = 1
    this.file = null
    this.errorMessage = null
    this.nodeListSub.unsubscribe()
  }

  get selectAll() {
    try {
      if (this.selectionList.selectedOptions.selected.length === this.nodeList.length && this.nodeList.length !== 0) {
        return 'checked'
      }
    } catch (e) {
      return 'unchecked'
    }
    return 'unchecked'
  }

  setSelectAll() {
    if (this.selectionList.selectedOptions.selected.length === this.nodeList.length) {
      this.selectionList.deselectAll()
    } else {
      this.selectionList.selectAll()
    }
  }

  @asyncLoadingGenerator()
  async confirmSelect() {
    this.selectedList = this.selectionList.selectedOptions.selected.map(item => item.value)
    this.step = 2
  }

  get canSubmit() {
    if (this.errorMessage) return false
    if (!this.file) return false
    return true
  }

  errorMessage = null
  file: null | File = null
  chainInfo: ChainInfo = this.appService.getChainInfo()

  @asyncLoadingGenerator()
  async submit() {
    if (!this.file) return
    try {
      const json: any = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsText(this.file)
        reader.onload = function(event) {
          if (typeof event.target.result === 'string') {
            try {
              const res = JSON.parse(event.target.result)
              resolve(res)
            } catch (e) {
              reject('导入失败，文件格式错误')
            }
          } else {
            reject('文件读取失败')
          }
        }
      })
      console.log(json)

      if (!Array.isArray(json)) return (this.errorMessage = '文件格式不对，未读取到数组')
      const params = {
        gensisBlockSignature: this.chainInfo.gensisBlockSignature,
        identityDatas: {},
      }
      for (let item of json) {
        if (!item.host || !item.secrets) continue
        const host = item.host.split(':')[0]
        if (!this.selectedList.includes(host)) continue
        params.identityDatas[host] = {}
        const { password } = await this.nodeService.getDbNode(host)

        for (let item2 of item.secrets) {
          if (Array.isArray(item2)) {
            const address = await getAddressFromSecret(item2[0], this.chainInfo.bnid)
            params.identityDatas[host][address] = {
              key: await mapp2pProtocolHelper.encrypt(password, item2[0]),
              secondKey: await mapp2pProtocolHelper.encrypt(password, item2[1]),
            }
          } else {
            const address = await getAddressFromSecret(item2, this.chainInfo.bnid)
            params.identityDatas[host][address] = { key: await mapp2pProtocolHelper.encrypt(password, item2) }
          }
        }
      }
      if (Object.keys(params.identityDatas).length === 0) return (this.errorMessage = '未读取到任何已选中host下对应的身份')
      const res = await this.api.batchAddNodeIdentity(params)
      if (res.code === 0) {
        this.result = res.data
        this.nodeService.updateNodeList()
        this.step = 3
      } else {
        this.snackBar.error(`r_${res.code}`)
      }
    } catch (e) {
      console.error(e)
      this.errorMessage = '文件解析失败'
    }
  }

  showFail() {
    if (this.result.failCount > 0) this.step = 4
  }

  back() {
    if (this.step === 3) {
      this.step = 2
    } else {
      this.nav.navigateBack(['node', 'list'])
    }
  }
}
