import { Injectable } from '@angular/core'
import { ServerInfo } from '@app/app.service'
import { DBServers } from '@helpers/db'
import { Api } from '@app/app.api'
import { ReplaySubject, interval } from 'rxjs'

@Injectable()
export class ServerService {
  private listSubject = new ReplaySubject<{ type: 'unsorted' | 'sorted'; servers: ServerInfo[] }>(1)
  servers = []
  list = this.listSubject.asObservable()
  isStopUpdating = false
  completionQueue = []
  constructor(private dbServers: DBServers, private api: Api) {
    setInterval(() => {
      console.log(this.completionQueue)
      if (this.completionQueue.length > 0 && !this.isStopUpdating) {
        this.reloadServers()
        this.completionQueue.pop()
      }
    }, 10000)
  }
  startUpdating() {
    this.isStopUpdating = false
    this.reloadServers()
  }
  stopUpdating() {
    this.isStopUpdating = true
  }
  async reloadServers() {
    try {
      let servers = await this.dbServers.getServers()
      this.servers = servers.map((s: any) => {
        return { ...s, status: 'off', managerCount: '--', userCount: '--', chainCount: '--' } as ServerInfo
      })
      this.listSubject.next({ servers: this.servers, type: 'unsorted' })
      this.updateInfoFromServer().then(x => {
        this.completionQueue.push(Date.now())
      })
    } catch (e) {
      console.error(e)
      this.listSubject.next(null)
    }
  }
  private async updateInfoFromServer() {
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
