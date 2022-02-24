import { Injectable } from '@angular/core'
import { Api } from './app.api'
import { SnackBar } from '@helpers/snackbar'
import { BackEventName, env, USER_ROLE } from '@helpers/constants'
import { NavController, Platform } from '@ionic/angular'
import { fromEvent, Observable } from 'rxjs'
import { BackButtonEvent } from '@ionic/core'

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

export interface PortConfig {
  [_id:string]: number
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

  private portConfig: PortConfig = {}

  public backEvent = fromEvent<BackButtonEvent>(document, BackEventName, { capture: true })

  constructor(
    private api: Api,
    private nav: NavController,
    private snackBar: SnackBar,
    private platform: Platform
  ) {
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
  getPortConfig() {
    return this.portConfig
  }
  get userIsDeveloper() {
    return this.userInfo && this.userInfo.role === USER_ROLE.Developer
  }
  get userIsChainAdmin() {
    return this.userInfo && this.userInfo.role === USER_ROLE.ChainAdmin
  }
  get userIsOM() {
    return this.userInfo && this.userInfo.role === USER_ROLE.OM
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
  // 获取用户交互方面的缓存
  private get UICacheKey() {
    return `UICache_${this.userInfo.uid}`
  }
  getUserUICache() {
    try {
      return JSON.parse(localStorage.getItem(this.UICacheKey) || '{}')
    } catch (e) {
      console.error(e)
      return {}
    }
  }
  setUserUICache(newCache) {
    let oldCache
    try {
      oldCache = JSON.parse(localStorage.getItem(this.UICacheKey) || '{}')
    } catch (e) {
      console.error(e)
      oldCache = {}
    }
    localStorage.setItem(this.UICacheKey, JSON.stringify(Object.assign(oldCache, newCache)))
  }
}
