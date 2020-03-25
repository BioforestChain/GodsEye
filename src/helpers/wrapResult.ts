class Result {
    code: number;
    message?: string;
    data?: any;
    constructor(code: number, message?: string, data?: any) {
        this.code = code;
        this.message = message;
        this.data = data;
    }
}

/**
 * 包装接口返回值
 *
 * @param code http statusCode
 * @param message 错误时的信息
 * @param data 正确时给客户端的数据
 * @return code,message,data
 */
export const wrapResult = (code: number, message?: string, data?: any) => {
    return new Result(code, message, data);
};
