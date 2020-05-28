import { Component, EventEmitter, HostBinding, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { slideInOutAnimation } from '@helpers/animations'
import './node-manage.scss'

@Component({
    selector: 'node-manage',
    template: `
        <ul class="menu">
          <li><a routerLink="list" routerLinkActive="active">节点列表</a></li>
          <li><a routerLink="add" routerLinkActive="active">新增</a></li>
        </ul>
        <router-outlet></router-outlet>
      `,
    animations: [slideInOutAnimation],
})
export class NodeManageComponent {
    @HostBinding('@routeAnimation') routeAnimation = true
}













// //-----2020年5月26日新增-----
//
// //新增节点信息
// /api/admin/nodeInfo
// method:post
// body:{
//     data: [
//         {
//             ip: string //节点ip,
//             secrets: string[] //受托人密钥数组
//         }
//     ]
// }
// auth:admin
// response:{
//     code: 200,
//         message: '',
//         data: { status: 1, msg: 'insert nodeInfo success' }
// }
//
// //更新节点信息
// /api/admin/nodeInfo
// method:put
// body: {
//     ip: string //要更改的节点ip,
//     newInfo: {//更新后的数据
//         secrets: string[] //更新后的密钥数组,
//         ip: string //更新后的ip,
//     }
// }
// auth:admin
// response:{
//     code: 200,
//         message: '',
//         data: { status: 1, msg: 'update nodeInfo success' }
// }
//
// //查询节点信息
// /api/admin/nodeInfo
// method:get
// urlParams:{
//     offset?:number //从第n条记录开始 默认0
//     limit?:number //返回n条记录 默认10
//     ip?:string //要查询的ip 默认返回所有ip
// }
// auth:admin
// response:{"code":200,
//     "message":"",
//     "data":{
//     "status":1,
//         "msg":"query nodeInfo success",
//         "data":{
//         "infos":[
//             {"secrets":["scan pass carpet coral pumpkin spell present decrease veteran text flower pioneer top speak jaguar wreck ask always hazard good know gift uncle frost"],
//                 "ip":"127.0.0.3",
//                 "netType":"testnet",
//                 "__v":0,
//                 "createdAt":"2020-05-26T06:39:49.158Z",
//                 "updatedAt":"2020-05-26T06:43:56.544Z"
//             }],
//             "count":1
//     }
// }
// }
//
// //删除节点信息
// /api/admin/nodeInfo
// method:delete
//     body: {
//     ip: string //要删除的数据的ip,
// }
// auth:admin
// response:{
//     code: 200,
//         message: '',
//         data: { status: 1, msg: 'delete nodeInfo success' }
// }
//
