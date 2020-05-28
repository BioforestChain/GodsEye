import { Component, EventEmitter, HostBinding, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
import './node-admin.scss'

@Component({
    selector: 'node-admin',
    template: `
        <ul class="menu">
          <li><a routerLink="list" routerLinkActive="active">查看</a></li>
          <li><a routerLink="add" routerLinkActive="active">编辑</a></li>
          <li><a routerLink="../../node-manage">返回</a></li>
        </ul>
        <router-outlet></router-outlet>
      `,
    animations: [slideInOutAnimation],
})
export class NodeAdminComponent {
    @HostBinding('@routeAnimation') routeAnimation = true
}





// //获取节点管理员
// /api/admin/nodeAdmin
// method:post
// body: {
//     ips: string[] //要获取的所有节点的ip数组
// }
// auth:admin
// response:{
//     code: 200,
//         message: '',
//         data: {
//         status: 1,
//             msg: '获取管理员成功1个，失败0个',
//             succInfo:
//         [
//             {
//                 ip: "127.0.0.1",
//                 systemAdmin: [
//                     {
//                         adminAddress: "cMPVU5d8U87bqPTZsLaWiyAv5UbZwMENip",
//                         adminAddTime: 1590476905795.1162,
//                         adminName: "bfchain33"
//                     },
//                     {
//                         adminAddress: "c5rSRneu7iXf8r8N87raRev24kHGmkvPMT",
//                         adminAddTime: 1590476905796.175,
//                         adminName: "bfchain32"
//                     },
//                     {
//                         adminAddress: "cKcsAB6U1KSkUrUsLr1ysdK5UrfCmFribi",
//                         adminAddTime: 1590476905796.7788,
//                         adminName: "bfchain34"
//                     }
//                 ]
//             }
//         ];,
//         failInfo: []
//     }
// }
//
// //批量设置节点管理员
// /api/admin/nodeAdmin
// method:put
// body: {
//     data: [
//         {
//             ip: string,
//             addSecrets: string[] //新增的管理员地址(address,这里字段名不是很符合 类似 cKcsAB6U1KSkUrUsLr1ysdK5UrfCmFribi),
//             delSecrets: string[] //删除的管理员地址(address,这里字段名不是很符合),
//         }
//     ]
// }
// auth:admin
// response:{
//     code: 200,
//         message: '',
//         data: {
//         status: 1,
//             msg: '设置管理员成功3个，失败0个',
//             succInfo: [
//             {
//                 ip: '127.0.0.1',
//                 systemAdmin: {
//                     adminAddress: 'cMPVU5d8U87bqPTZsLaWiyAv5UbZwMENip',
//                     adminAddTime: 1590476905795.1162,
//                     adminName: 'bfchain33'
//                 }
//             },
//             {
//                 ip: '127.0.0.1',
//                 systemAdmin: {
//                     adminAddress: 'c5rSRneu7iXf8r8N87raRev24kHGmkvPMT',
//                     adminAddTime: 1590476905796.175,
//                     adminName: 'bfchain32'
//                 }
//             },
//             {
//                 ip: '127.0.0.1',
//                 systemAdmin: {
//                     adminAddress: 'cKcsAB6U1KSkUrUsLr1ysdK5UrfCmFribi',
//                     adminAddTime: 1590476905796.7788,
//                     adminName: 'bfchain34'
//                 }
//             }
//         ],
//             failInfo: []
//     }
// }

