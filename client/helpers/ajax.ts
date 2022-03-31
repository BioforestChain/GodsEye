import { fetchUrl, env } from './constants'

const DEFAULT_OPTIONS = {
  method: 'GET',
  // mode: 'cors',
  headers: {
    'Cache-Control': 'no-cache',
    'Content-type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  },
}
const DEFAULT_TIMEOUT = 60 * 1000
export interface Config {
  timeout?: number
  callback?: (res: any, statusCode: number) => any
}
function transform(params) {
  let arr = []
  Object.keys(params).forEach((key) => {
    if (params[key] !== undefined && params[key] !== null) {
      arr.push(`${key}=${params[key]}`)
    }
  })
  return arr
}
function replacer(key, value) {
  if (value !== undefined && value !== null) {
    return value
  }
  return undefined
}
export class Ajax {
  private serverIp = fetchUrl
  private token = ''
  readonly ajaxCallback
  constructor(defaultAjaxCallback) {
    this.ajaxCallback = defaultAjaxCallback
    if (env === 'development') {
      this.token = localStorage.getItem('token') || ''
    }
  }
  setServerIp(ip) {
    this.serverIp = /^https?:\/\//i.test(ip) ? ip : 'http://' + ip
  }
  getServerIp() {
    return this.serverIp
  }
  setToken(token) {
    if (env === 'development') {
      localStorage.setItem('token', token)
    }
    this.token = token
  }
  removeTokenAndServerIp() {
    if (env === 'development') {
      localStorage.removeItem('token')
    }
    this.token = ''
    this.serverIp = ''
  }
  private advanceFetch(apiUrl, options, config: Config = {}) {
    return Promise.race([
      new Promise<any>((resolve) => {
        // 请求
        fetch(apiUrl, options)
          .then(async (res) => {
            return res.text().then((resText) => {
              try {
                const resJson = JSON.parse(resText)
                resolve({ data: resJson, statusCode: res.status })
              } catch (e) {
                resolve({ data: resText, statusCode: res.status })
              }
            })
          })
          .catch((err) => {
            resolve({ data: err, statusCode: 500 })
          })
      }),
      new Promise<any>((resolve) => {
        setTimeout(() => {
          resolve({ data: {}, statusCode: 504 })
        }, config.timeout || DEFAULT_TIMEOUT)
      }),
    ]).then((data) => {
      if (config.callback) return config.callback(data.data, data.statusCode)
      return this.ajaxCallback(data.data, data.statusCode)
    })
  }

  private send(method, url, params, options, config: Config) {
    let apiUrl = /^https?:\/\//i.test(url) ? url : this.serverIp + url
    const fetchOptions = Object.assign({}, DEFAULT_OPTIONS, options, { method })
    if (this.token) {
      fetchOptions.headers.token = this.token
    }
    if (method === 'GET') {
      apiUrl += `${apiUrl.indexOf('?') === -1 ? '?' : ''}${transform(params).join('&')}`
    } else if (params instanceof FormData) {
      fetchOptions.body = params
      delete fetchOptions.headers['Content-type']
    } else {
      fetchOptions.body = JSON.stringify(params, replacer)
      fetchOptions.headers['Content-type'] = 'application/json'
    }
    return this.advanceFetch(apiUrl, fetchOptions, config)
  }

  public get(url, params = {}, options = {}, config?: Config) {
    return this.send('GET', url, params, options, config).catch((err) => {return err});
  }
  public post(url, params = {}, options = {}, config?: Config) {
    return this.send('POST', url, params, options, config).catch((err) => {return err});
  }
  public put(url, params = {}, options = {}, config?: Config) {
    return this.send('PUT', url, params, options, config).catch((err) => {return err});
  }
  public delete(url, params = {}, options = {}, config?: Config) {
    return this.send('DELETE', url, params, options, config).catch((err) => {return err});
  }
}
