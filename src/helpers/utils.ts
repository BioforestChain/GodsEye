import { errorCode } from "./errorCode";

class Utils {
    /**
     * 把二维数组展开成一维数组
     *
     * @param value 二维数组
     * @return 展开后的一维数组
     */
    flatten<T>(value: T[][]): T[] {
        let returnArr: T[] = [];
        value.map(v => {
            returnArr = returnArr.concat(v);
        });
        return returnArr;
    }

    /**
     * 获取错误码对应的文字
     *
     * @param code 原始错误码字符串
     * @return 错误码对应的文字，如果没有文字则返回错误号
     */
    getErrorString(code: string): string {
        const codeArray = code.split("_");
        const codeNumber = codeArray[codeArray.length - 1];
        let codeMessage = errorCode[codeNumber];
        if (!codeMessage) {
            return `errorCode: ${codeNumber}`;
        }
        return codeMessage;
    }
}

export const utils = new Utils();
