import { Injectable, OnDestroy, OnInit } from '@angular/core'
import { Api } from './app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { env } from '@helpers/constants'

// //用户身份
// enum ROLE {
//   /**超级管理员 */
//   SUPER_ADMIN = 13,
//   /**管理员 */
//   ADMIN = 5,
//   /**用户 */
//   USER = 2,
// }
//
// //用户状态
// enum USER_STATUS {
//   /**正常 */
//   NORMAL = 0,
//   /**未激活 */
//   UNACTICATED = 1,
// }
export enum UserRole{
  // 节点管理员
  NodeAdmin = 2,
  // 链管理员
  ChainAdmin = 5,
  // 超级管理员
  SuperAdmin = 13
}
export interface UserInfo {
  name: string,
  role: UserRole
  status: 0 | 1,
  email: string
}
export interface ChainInfo {
  bnid: string,
  createAt: string
  magic: string,
  assetType: string,
  chainName: string
}
export interface NodeInfo {
  hostname: string
  port: number
  createdAt: number
  updatedAt: number
  delegates: string[] //受托人列表,不是身份列表
  name: string //节点名称 可能为undefined
}
export interface DelegateInfo{
  address:string
  createTime:string
}

@Injectable()
export class AppService {
  // 用户信息，每次都要登录
  private userInfo: UserInfo | null = null
  // 链信息
  private chainInfo: ChainInfo | null = null
  // 节点信息
  private nodeInfo: NodeInfo| null = null
  // 身份（地址）信息
  private delegateInfo: DelegateInfo| null = null

  constructor(private api: Api, private router: Router, private snackBar: SnackBar) {
    if (env === 'development') {
      const userInfo = localStorage.getItem('userInfo')
      if (userInfo) {
        this.userInfo = JSON.parse(userInfo)
      }
      const chainInfo = localStorage.getItem('chainInfo')
      if (chainInfo) {
        this.chainInfo = JSON.parse(chainInfo)
      }
      const nodeInfo = localStorage.getItem('nodeInfo')
      if (nodeInfo) {
        this.nodeInfo = JSON.parse(nodeInfo)
      }
      const delegateInfo = localStorage.getItem('delegateInfo')
      if (delegateInfo) {
        this.delegateInfo = JSON.parse(delegateInfo)
      }
    }
  }

  getUserInfo() {
    if (!this.userInfo) {
      this.snackBar.error('tip_invalidLogin')
      this.router.navigate(['login'])
    } else {
      return this.userInfo
    }
  }
  setUserInfo(info) {
    if (env === 'development') {
      localStorage.setItem('userInfo', JSON.stringify(info))
    }
    this.userInfo = info
  }
  removeUserInfo() {
    this.userInfo = null
  }
  get userIsNodeAdmin() {
    return this.userInfo && this.userInfo.role===UserRole.NodeAdmin
  }
  get userIsChainAdmin() {
    return this.userInfo && this.userInfo.role===UserRole.ChainAdmin
  }
  get userIsSuperAdmin() {
    return this.userInfo && this.userInfo.role===UserRole.SuperAdmin
  }

  getChainInfo() {
    if (!this.chainInfo) {
      this.snackBar.error('tip_invalidChain')
      this.router.navigate(['chain'])
    } else {
      return this.chainInfo
    }
  }
  setChainInfo(chainInfo) {
    if (env === 'development') {
      localStorage.setItem('chainInfo', JSON.stringify(chainInfo))
    }
    this.chainInfo = chainInfo
  }
  removeChainInfo() {
    this.chainInfo = null
  }

  getNodeInfo() {
    if (!this.nodeInfo) {
      this.snackBar.error('tip_invalidNode')
      this.router.navigate(['node'])
    } else {
      return this.nodeInfo
    }
  }
  setNodeInfo(nodeInfo) {
    if (env === 'development') {
      localStorage.setItem('nodeInfo', JSON.stringify(nodeInfo))
    }
    this.nodeInfo = nodeInfo
  }
  removeNodeInfo() {
    this.nodeInfo = null
  }

  getDelegateInfo() {
    if (!this.delegateInfo) {
      this.snackBar.error('tip_invalidDelegate')
      this.router.navigate(['delegate'])
    } else {
      return this.delegateInfo
    }
  }
  setDelegateInfo(delegateInfo) {
    if (env === 'development') {
      localStorage.setItem('delegateInfo', JSON.stringify(delegateInfo))
    }
    this.delegateInfo = delegateInfo
  }
  removeDelegateInfo() {
    this.delegateInfo = null
  }

}
