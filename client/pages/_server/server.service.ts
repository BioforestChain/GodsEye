import { Injectable } from '@angular/core'
import { ServerInfo } from '@app/app.service'
import { DBServers } from '@helpers/db'
import { Api } from '@app/app.api'
import { ReplaySubject } from 'rxjs'

@Injectable()
export class ServerService {
  private listSubject = new ReplaySubject<{ type: 'unsorted' | 'sorted'; servers: ServerInfo[] }>(1)
  servers = []
  alreadySortedOnlineCount = 0
  list = this.listSubject.asObservable()
  isStopUpdating = false
  updateHandle
  token
  constructor(private dbServers: DBServers, private api: Api) {}
  startUpdating() {
    this.isStopUpdating = false
    this.reloadServers()
  }
  stopUpdating() {
    this.isStopUpdating = true
    if (this.updateHandle) {
      clearTimeout(this.updateHandle)
    }
  }
  async reloadServers() {
    this.token = Math.random()
    this.alreadySortedOnlineCount = 0
    try {
      let servers = await this.dbServers.getServers()
      this.servers = servers.map((s: any) => {
        return { ...s, status: 'off', managerCount: '--', userCount: '--', chainCount: '--' } as ServerInfo
      })
      this.listSubject.next({ servers: this.servers, type: 'unsorted' })
      this.updateInfoFromServer(this.token).then(x => {
        if (x !== this.token) {
          // 若token不一致，则表示此处的函数是由已过期的请求触发的 。 不放行，否则造成越来越多的请求
          return
        }
        if (this.updateHandle) {
          clearTimeout(this.updateHandle)
        }
        this.updateHandle = setTimeout(() => {
          if (this.isStopUpdating) {
            return
          }
          this.reloadServers()
        }, 10000)
      })
    } catch (e) {
      console.error(e)
      this.listSubject.next(null)
    }
  }
  private async updateInfoFromServer(token: number): Promise<number> {
    // 从服务器加载信息
    const tasks = this.servers.map((server, idx) => {
      const a = `${server.host}/serverInfo`
      const url = /^https?:\/\//i.test(a) ? a : 'http://' + a
      // console.log(url)
      return this.buildQueryTask(url, idx)
        .then(({ data, index }) => {
          server.managerCount = data.managerCount
          server.chainCount = data.chainCount
          server.userCount = data.userCount
          server.status = 'on'
          this.sortServers()
        })
        .catch(e => {
          server.status = 'off'
          console.warn(`warn: server info update (from server) fail: ${server.name}, error info: ${e}`)
        })
    })
    await Promise.all(tasks)
    this.sortServers()
    return Promise.resolve(token)
  }
  private sortServers() {
    const servers = this.servers
    const sortByTime = (a: ServerInfo, b: ServerInfo) => a.createTime - b.createTime
    const onServers = servers.filter(x => x.status === 'on').sort(sortByTime)
    const offServers = servers.filter(x => x.status === 'off').sort(sortByTime)
    this.servers = [...onServers, ...offServers]
    this.listSubject.next({ servers: this.servers, type: 'sorted' })
  }
  private async buildQueryTask(url, index): Promise<any> {
    return new Promise((resolve, reject) => {
      const ajaxCallback = (res, statusCode) => {
        if (res.code === 0) {
          return Promise.resolve(res)
        } else {
          return Promise.reject(res)
        }
      }
      this.api
        .getServerInfo(url, { callback: ajaxCallback })
        .then(info => resolve({ data: info.data, index }))
        .catch(e => reject(e))
    })
  }
}
