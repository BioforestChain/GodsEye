import uuid from "uuid";

export class UpgradeUtil {
    /**
     * 获取UUID
     * @returns {string}
     */
    public static getUuid(): string {
        return uuid.v4().replace(/-/g, "");
    }

    /**
     * 判断版本号的格式是否正确
     * 计算版本值
     * @param {string} version 1.1.0 or v1.1.0 or V1.1.0
     * @param {boolean} format true：返回版本号 false：返回版本值
     * @returns
     */
    public static versionToNumber(version: string, format: boolean = false) {
        if (!/^v?\d(\d?){2}(\.\d(\d?){2}){2}$/i.test(version)) {
            return false;
        }

        const vcode = version.toString().replace(/^v/i, "");
        if (format) return vcode;

        /* 一共分三位：
         * 大版本号：*1000000
         * 中版本号：*1000
         * 小版本号：*1
         */
        const vcodeArr = vcode.split(".");
        let res = 0;
        res += (parseInt(vcodeArr[0]) || 0) * 1000000;
        res += (parseInt(vcodeArr[1]) || 0) * 1000;
        res += parseInt(vcodeArr[2]) || 0;
        return res;
    }
}
