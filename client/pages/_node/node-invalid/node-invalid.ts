import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core'
import './node-invalid.scss'
import { ViewWillEnter, ViewWillLeave } from '@ionic/angular'
import { debounceTime, last, takeLast } from 'rxjs/operators'
import { Subscription } from 'rxjs'
import { AppService } from '@app/app.service'
import { Api } from '@app/app.api'
import { NODE_LIST_TYPE } from '@helpers/constants'
import { NodeService } from '@pages/_node/node.service'
import { Router } from '@angular/router'


@Component({
  selector: 'node-invalid',
  templateUrl: 'node-invalid.html',
})
export class NodeInvalid implements OnInit, ViewWillEnter, ViewWillLeave, AfterViewInit, OnDestroy {
  constructor(private api: Api, private appService: AppService, private router:Router, private nodeService: NodeService) {
  }
  ngOnInit() {
  }
  ionViewWillEnter() {
  }
  ionViewWillLeave() {
  }

  ngAfterViewInit() {
  }
  ngOnDestroy() {
  }

}
