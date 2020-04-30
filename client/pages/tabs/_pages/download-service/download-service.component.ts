import { Component, HostBinding } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'

import './download-service.scss'

@Component({
  selector: 'download-service',
  template: `
    <ul class="menu">
      <li><a routerLink="list" routerLinkActive="active">已上传列表</a></li>
      <li><a routerLink="add" routerLinkActive="active">新增</a></li>
    </ul>
    <router-outlet></router-outlet>
  `,
  animations: [slideInOutAnimation],
})
export class DownloadServiceComponent {
  @HostBinding('@routeAnimation') routeAnimation = true
}


