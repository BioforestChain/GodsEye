import { RESPONSE_CODE } from '../common'
class Result {
    code: RESPONSE_CODE
    message: string
    data?: BFChainGodEyes.ResponseData
    constructor(code: RESPONSE_CODE, message?: string, data?: BFChainGodEyes.ResponseData) {
        this.code = code
        this.message = message || ''
        this.data = data
    }
}

/**
 * 包装接口返回值
 *
 * @param code 状态码
 * @param message 错误时的信息
 * @param data 正确时给客户端的数据
 * @return code,message,data
 */
export const wrapResult = (code: RESPONSE_CODE, message?: string, data?: BFChainGodEyes.ResponseData) => {
    return new Result(code, message, data)
}

export const wrapMessage = (respData: BFChainGodEyes.ApiRetData) => {
    // let msg = ''
    // if (respData.code === RESPONSE_CODE.NORMAL) {
    //     if (respData.succInfo) {
    //         msg += ` 成功${respData.succInfo.length}.`
    //     }
    //     if (respData.failInfo) {
    //         msg += ` 失败${respData.failInfo.length}.`
    //         if (respData.failInfo.length > 0) {
    //             msg += `\n失败原因如下:\n`
    //             for (const failInfo of respData.failInfo) {
    //                 msg += `${failInfo.ip}: ${failInfo.message};\n`
    //             }
    //         }
    //     }
    // } else {
    //     msg += ` 失败(${respData.msg})`
    // }
    // return msg
}
