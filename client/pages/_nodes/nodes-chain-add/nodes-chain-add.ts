import { Component, ViewChild } from '@angular/core'

import './nodes-chain-add.scss'
import { Api } from '@app/app.api'


@Component({
  selector: 'nodes-chain-add',
  templateUrl: 'nodes-chain-add.html',
})
export class NodesChainAdd {
  @ViewChild('genesisBlockBox') genesisBlockBox
  @ViewChild('genesisBlock') genesisBlock
  @ViewChild('licenseBox') licenseBox
  @ViewChild('license') license
  public disabled = false
  constructor(private api: Api) {
  }
}
