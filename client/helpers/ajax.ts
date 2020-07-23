import { fetchUrl, env } from './constants'

const DEFAULT_OPTIONS = {
  method: 'GET',
  // mode: 'cors',
  headers: {
    'Cache-Control': 'no-cache',
    'Content-type': 'application/json',
    'Access-Control-Allow-Origin': '*'
  },
}
const DEFAULT_TIMEOUT = 300 * 1000

function transform(params) {
  return Object.keys(params).map(key => `${key}=${params[key]}`)
}
export class Ajax {
  private serverIp = fetchUrl
  readonly ajaxCallback
  constructor(defaultAjaxCallback) {
    this.ajaxCallback = defaultAjaxCallback
  }
  setServerIp(ip) {
    this.serverIp = ip
  }
  private advanceFetch(apiUrl, options, timeout) {
    return Promise.race([
      new Promise<any>((resolve, reject) => {
        // 请求
        fetch(apiUrl, options).then(async res => {
          return res.text().then(resText => {
            try {
              const resJson = JSON.parse(resText)
              resolve({ data: resJson, statusCode: res.status })
            } catch (e) {
              resolve({ data: resText, statusCode: res.status })
            }
          })
        }).catch(err => {
          resolve({ data: err, statusCode: 500 })
        })
      }),
      new Promise<any>((resolve) => {
        setTimeout(() => {
          resolve({ data: {}, statusCode: 504 })
        }, timeout)
      }),
    ]).then(data => {
      return this.ajaxCallback(data.data, data.statusCode)
    })
  }

  private send(method, url, params, options, timeout) {
    let apiUrl = /^https?:\/\//i.test(url) ? url : this.serverIp + url
    const fetchOptions = Object.assign({}, DEFAULT_OPTIONS, options, { method })
    if (method === 'GET') {
      apiUrl += `${apiUrl.indexOf('?') === -1 ? '?' : ''}${transform(params).join('&')}`
    } else if (params instanceof FormData) {
      fetchOptions.body = params
      delete fetchOptions.headers['Content-type']
    } else  {
      fetchOptions.body = JSON.stringify(params)
    }
    return this.advanceFetch(apiUrl, fetchOptions, timeout)
  }

  public get(url, params = {}, options = DEFAULT_OPTIONS, timeout = DEFAULT_TIMEOUT) {
    return this.send('GET', url, params, options, timeout)
  }
  public post(url, params = {}, options = DEFAULT_OPTIONS, timeout = DEFAULT_TIMEOUT) {
    return this.send('POST', url, params, options, timeout)
  }
  public put(url, params = {}, options = DEFAULT_OPTIONS, timeout = DEFAULT_TIMEOUT) {
    return this.send('PUT', url, params, options, timeout)
  }
  public delete(url, params = {}, options = DEFAULT_OPTIONS, timeout = DEFAULT_TIMEOUT) {
    return this.send('DELETE', url, params, options, timeout)
  }

}
