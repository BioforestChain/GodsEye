import { fetchUrl, env } from './constants'

const DEFAULT_OPTIONS = {
  method: 'GET',
  headers: {
    'Cache-Control': 'no-cache',
    'Content-type': 'application/json'
  },
}
const DEFAULT_TIMEOUT = 300 * 1000

function transform(params) {
  return Object.keys(params).map(key => `${key}=${params[key]}`)
}
export class Ajax {
  readonly ajaxCallback
  constructor(defaultAjaxCallback) {
    this.ajaxCallback = defaultAjaxCallback
  }
  private advanceFetch(apiUrl, options, timeout) {
    return Promise.race([
      new Promise<any>((resolve, reject) => {
        // 请求
        fetch(apiUrl, options).then(async res => {
          return res.text().then(resText => {
            try {
              const resJson = JSON.parse(resText)
              resJson.status = res.status
              resolve(resJson)
            } catch (e) {
              resolve(resText)
            }
          })
        }).catch(err => {
          resolve(err)
        })
      }),
      new Promise<any>((resolve) => {
        setTimeout(() => {
          resolve('timeout')
        }, timeout)
      }),
    ]).then(data => {
      return this.ajaxCallback(data)
    })
  }

  private send(method, url, params, options, timeout) {
    let apiUrl = /^https?:\/\//i.test(url) ? url : fetchUrl + url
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
