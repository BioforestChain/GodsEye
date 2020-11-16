import { Injectable } from '@angular/core'
import { Api } from './app.api'
import { Router } from '@angular/router'
import { SnackBar } from '@helpers/snackbar'
import { env, USER_ROLE } from '@helpers/constants'
import { NavController } from '@ionic/angular'

export interface ServerInfo {
  name: string
  host: string
  createTime: number
  managerCount?: number
  userCount?: number
  chainCount?: number
  status?: 'on' | 'off'
}
export interface UserInfo {
  name: string
  role: USER_ROLE
  status: 0 | 1
  email: string
  uid: string
}
export interface ChainInfo {
  bnid: string
  createAt: string
  gensisBlockSignature: string
  assetType: string
  chainName: string
  magic: string
}
export interface AppConfig {
  dismissedTip: {
    [subject: string]: boolean
  }
}

@Injectable()
export class AppService {
  // 上帝之眼服务器信息
  private serverInfo: ServerInfo | null = null
  // 用户信息，每次都要登录
  private userInfo: UserInfo | null = null
  // 链信息
  private chainInfo: ChainInfo | null = null
  // 应用配置
  private appConfig: AppConfig | null = null

  private onBackButtonFn: Function | null = null

  private backButtonHandler

  constructor(private api: Api, private nav: NavController, private snackBar: SnackBar) {
    if (env === 'development') {
      const serverInfo = localStorage.getItem('serverInfo')
      if (serverInfo) {
        this.setServerInfo(JSON.parse(serverInfo))
      }
      const userInfo = localStorage.getItem('userInfo')
      if (userInfo) {
        this.userInfo = JSON.parse(userInfo)
      }
      const chainInfo = localStorage.getItem('chainInfo')
      if (chainInfo) {
        this.chainInfo = JSON.parse(chainInfo)
      }
    }
  }
  setOnBackButtonEventHandler(fn: Function) {
    this.onBackButtonFn = fn
  }
  interceptBackButton() {
    this.onBackButtonFn = null
    if (this.backButtonHandler == null) {
      this.backButtonHandler = (e) => {
        // @ts-ignore
        e.detail.register(10, () => {
          const fn = this.onBackButtonFn
          if (fn) {
            fn()
          }
        })
      }
      document.addEventListener('ionBackButton', this.backButtonHandler)
    }
  }

  setServerInfo(serverInfo) {
    this.api.setServerIp(`${serverInfo.host}`)
    this.serverInfo = serverInfo
    if (env === 'development') {
      localStorage.setItem('serverInfo', JSON.stringify(serverInfo))
    }
  }
  getServerInfo() {
    if (!this.serverInfo) {
      this.snackBar.error('tip_invalidServer')
      this.nav.navigateRoot(['server'])
    }
    return this.serverInfo
  }

  setAppConfig(config) {
    this.appConfig = config
    if (env === 'development') {
      localStorage.setItem('appConfig', JSON.stringify(config))
    }
  }
  getAppConfig() {
    if (!this.appConfig) {
      this.appConfig = { dismissedTip: {} }
    }
    return this.appConfig
  }

  getUserInfo() {
    if (!this.userInfo) {
      this.snackBar.error('tip_invalidLogin')
      this.nav.navigateRoot(['server'])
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
  /*get userIsNodeAdmin() {
    return this.userInfo && this.userInfo.role === USER_ROLE.NodeAdmin
  }*/
  get userIsChainAdmin() {
    return this.userInfo && this.userInfo.role === USER_ROLE.ChainAdmin
  }
  get userIsSuperAdmin() {
    return this.userInfo && this.userInfo.role === USER_ROLE.SuperAdmin
  }

  getChainInfo() {
    if (!this.chainInfo) {
      this.snackBar.error('tip_invalidChain')
      this.nav.navigateRoot(['server'])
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
  // 获取用户交互方面的缓存，一般记录只展示一次的东西
  getUserUICache() {
    const cache = localStorage.getItem(`${this.userInfo.uid}_userUICache`)
    if (cache) return JSON.parse(cache)
    return {}
  }
  setUserUICache(cache) {
    localStorage.setItem(`${this.userInfo.uid}_userUICache`, JSON.stringify(cache))
  }
}
