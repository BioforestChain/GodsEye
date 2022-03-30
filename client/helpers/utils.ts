import { encodeUTF8ToBinary } from '@bfchain/util'
import { keypairHelper } from '@bfchain/core-crypto'
import { browserCryptoHelper } from './browser-crypto'
import { decodeBinaryToHex } from '@bfchain/util'
import { base58 } from '@bfchain/core-util-base58'
import { BBuffer } from '@bfchain/util'
import { Injectable } from '@angular/core'
import dayjs from 'dayjs'
import duration from 'dayjs/plugin/duration'

dayjs.extend(duration)

export function guid() {
  function S4() {
    return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1)
  }

  return S4() + S4() + '-' + S4() + '-' + S4() + '-' + S4() + '-' + S4() + S4() + S4()
}

export const ipReg = /^(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])$/
// const ipValidRegEx = /^((25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
export const passwordReg = /^(?=.*[a-z])(?=.*[\d])(?=.*[A-Z])[^]{6,12}$/
export const nodePasswordReg = /^(?=.*?[0-9]+)(?=.*?[a-z]+)(?=.*?[A-Z]+).{8,20}$/
// IP地址和端口的正则， 端口可选
export const ipPortReg = /^(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])(:\d+$)?/
// IP地址和端口的正则，端口必填
export const hostReg = /^(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])(:\d+$)/
export const domainReg = /^(?=^.{3,255}$)[a-zA-Z0-9][-a-zA-Z0-9]{0,62}(\.[a-zA-Z0-9][-a-zA-Z0-9]{0,62})+$/
export const emailReg = /^\s*\w+(?:\.{0,1}[\w-]+)*@[A-Za-z0-9]+(?:[-.][A-Za-z0-9]+)*(\.[A-Za-z0-9]+\s*)?$/

export const zhReg = /[\u4E00-\u9FFF]+/g

export function isMobile() {
  return Boolean(
    navigator.userAgent.match(/Android/i) ||
    navigator.userAgent.match(/webOS/i) ||
    navigator.userAgent.match(/iPhone/i) ||
    navigator.userAgent.match(/iPad/i) ||
    navigator.userAgent.match(/iPod/i) ||
    navigator.userAgent.match(/BlackBerry/i) ||
    navigator.userAgent.match(/Windows Phone/i)
  )
}

export async function cryptoSha256(value) {
  const data = new TextEncoder().encode(value)
  const res = await browserCryptoHelper.sha256(data)
  return decodeBinaryToHex(res)
}

const FROZEN_PK_ADD_WM = new Map()

/**根据私钥获取公钥Buffer */
/**
 * 根据主密码生成密钥对
 *
 * @param secret 主密码
 * @param bnid 链的BNID
 */
export async function getAddressFromSecret(secret, bnid) {
  const secretKeypair = await keypairHelper.create(await browserCryptoHelper.sha256(encodeUTF8ToBinary(secret)))
  const publicKey = secretKeypair.publicKey
  /**根据公钥生成地址的二进制数据 */
  const cachedResult = FROZEN_PK_ADD_WM.get(publicKey)
  if (cachedResult) return cachedResult
  const h1 = await browserCryptoHelper.sha256(publicKey)
  const h2 = await browserCryptoHelper.ripemd160(h1)
  const tmp = await browserCryptoHelper.sha256(h2)
  const tmp2 = await browserCryptoHelper.sha256(tmp)
  const address = base58.encode(BBuffer.concat([h2, tmp2], h2.length + 4))
  const finalAddress = `${bnid}${address}`
  FROZEN_PK_ADD_WM.set(publicKey, finalAddress)
  return finalAddress
}

export function infiniteScroll(event, viewType, pages, cb) {
  if (pages.offset + pages.limit >= pages.count) return
  let shouldGetNext = false
  if (viewType === 1) {
    const scrollWidth = event.target.scrollWidth
    const scrollLeft = event.target.scrollLeft
    const width = event.target.offsetWidth
    const buffer = 200
    console.log(scrollWidth, scrollLeft, width)
    if (scrollWidth - scrollLeft - width < buffer) {
      shouldGetNext = true
    }
  }
  if (viewType === 2) {
    const scrollHeight = event.target.scrollHeight
    const scrollTop = event.target.scrollTop
    const height = event.target.offsetHeight
    const buffer = 200
    console.log(scrollHeight, scrollTop, height)
    if (scrollHeight - scrollTop - height < buffer) {
      shouldGetNext = true
    }
  }
  if (shouldGetNext) {
    pages.offset += pages.limit
    cb()
  }
}
export function getVersionNumber(version: string) {
  const vcode = version[0] === 'v' ? version.substring(1) : version
  /* 一共分三位：
   * 大版本号：*100000000
   * 中版本号：*10000
   * 小版本号：*1
   */
  const vcodeArr = vcode.split('.')
  let res = 0
  res += (parseInt(vcodeArr[0]) || 0) * 100000000
  res += (parseInt(vcodeArr[1]) || 0) * 10000
  res += parseInt(vcodeArr[2]) || 0
  return res
}
export function pySegSort(arr, empty?) {
  // if (!String.prototype.localeCompare) return null
  const letters = '*abcdefghjklmnopqrstwxyz'.split('')
  const zh = '阿八嚓哒妸发旮哈讥咔垃痳拏噢妑七呥扨它穵夕丫帀'.split('')

  let segs = letters.map((item) => ({ letter: item, data: [] }))
  // let curr
  arr.forEach((item) => {
    let letter = item.name[0].toLowerCase()
    if (item.name[0].match(zhReg)) {
      // 不能用reg.test(...)
      if (item.name[0] === '曾') {
        segs.find((i) => i.letter === 'z').data.push(item)
        return
      }
      letters.forEach((item2, index) => {
        if ((!zh[index - 1] || zh[index - 1].localeCompare(letter, 'zh') <= 0) && letter.localeCompare(zh[index], 'zh') == -1) {
          segs.find((i) => i.letter === item2).data.push(item)
        }
      })
    } else if (/[a-zA-Z]/.test(letter)) {
      segs.find((i) => i.letter === letter).data.push(item)
    } else {
      segs.find((i) => i.letter === '*').data.push(item)
    }
  })
  // letters.forEach((item, index) => {
  //   curr = { letter: item, data: [] }
  //   arr.forEach(item2 => {
  //     if (zhReg.test(item2.name[0])) {
  //       if ((!zh[index - 1] || zh[index - 1].localeCompare(item2.name[0], 'zh') <= 0) && item2.name[0].localeCompare(zh[index], 'zh') == -1) {
  //         curr.data.push(item2)
  //       }
  //     }
  //     if (/[a-zA-Z]/.test(item2.name[0])) {
  //       if (item2.name[0].toLowerCase() === item) {
  //         curr.data.push(item2)
  //       }
  //     }
  //   })
  //   if (empty || curr.data.length) {
  //     segs.push(curr)
  //     curr.data.sort(function(a, b) {
  //       return a.name.localeCompare(b.name, 'zh')
  //     })
  //   }
  // })
  return segs.filter((item) => item.data.length > 0)
}
// export async function aes256Encrypt(data: string, key: string, version: number = 1) {
//   if (!data) return ''
//   const dataBuffer = Buffer.from(data)
//   switch (version) {
//     case 1:
//       const iv = crypto.getRandomValues(new Uint8Array(16))
//       const pwd_uint8 = await browserCryptoHelper.sha256(iv)
//       const encipher = crypto.subtle.generateKey('AES-256-CTR', pwd_uint8, iv)
//       return Buffer.concat([new Uint8Array([1]), iv, encipher.update(dataBuffer)]).toString('base64')
//     default:
//       return ''
//   }
// }
//
// export function aes256Decrypt(encrypted: string, key: string) {
//   if (!encrypted) return ''
//   const dataBuffer = Buffer.from(encrypted, 'base64')
//   const version = dataBuffer[0]
//   switch (version) {
//     case 1:
//       const iv = dataBuffer.slice(1, 17)
//       // iv = iv || Buffer.alloc(16, 0)
//       const pwd_uint8 = new Uint8Array(
//         crypto.createHash('sha256').update(key).digest().buffer,
//       )
//       const clearEncoding = 'utf8'
//       const cipherEncoding = 'binary'
//       const decipher = crypto.createDecipheriv('AES-256-CTR', pwd_uint8, iv)
//       return (decipher.update as any)(dataBuffer.slice(17), cipherEncoding, clearEncoding)
//     default:
//       return ''
//   }
// }

export function getFileJson(file: File) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsText(file)
    reader.onload = function (event) {
      if (typeof event.target.result === 'string') {
        try {
          const res = JSON.parse(event.target.result)
          resolve(res)
        } catch (e) {
          reject('导入失败，文件格式错误')
        }
      } else {
        reject('文件读取失败')
      }
    }
  })
}
/**
 * 获取`months`个月到现在的天数
 */
export function getDaysFromMonthsAgo(months: number) {
  return dayjs.duration(dayjs().diff(dayjs().subtract(months, 'month'))).asDays()
}
/**
 * 获取`v`个`unit`到现在的timestamp
 */
export function getTimeAgo(v: number, unit: 'month' | 'day') {
  const d = dayjs().subtract(v, unit).toDate()
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}
/**
 * 将 `dateStr` 字符串转换为`Date`对象
 */
export function parseDate(dateStr: string) {
  return dayjs(dateStr).toDate()
}

/**
*  判断是否在区间内
* @param target 
* @returns scope
*/
export function GetMinMaxScope(target,min = 'min',max = 'max') {
  return (target.hasError(min) || target.hasError(max));
}