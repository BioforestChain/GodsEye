import { Pipe, PipeTransform } from "@angular/core";
import BigNumber from "bignumber.js";

const isN = <T>(v, default_v: T) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : default_v);
@Pipe({
  name: "amountEuler",
})
export class AmountEulerPipe implements PipeTransform {
  /**
   * Takes a value and makes it lowercase.
   */
  static transformToNum(num: number | string | BigNumber) {
    const bn = new BigNumber(num).dividedBy(1e8);
    return bn.toNumber();
  }
  static transform(
    num: number | string | BigNumber,
    opts: {
      dividedBy?: number;
      toFixed?: number;
      /**在不影响显示结果的情况下对其进行显示缩小 */
      maxLength?: number;
      /**尽可能地缩小显示长度 */
      maxMaskLength?: number;
    } = {},
  ) {
    const dividedBy = isN(opts.dividedBy, 8);
    const bn = new BigNumber(num).dividedBy(Math.pow(10, dividedBy));
    const toFixed = isN(opts.toFixed, 8); // typeof opts.toFixed === "number" && Number.isFinite(opts.toFixed) && opts.toFixed >= 0 ? opts.toFixed : 8;
    let res = "0";
    if (bn.isNaN()) {
      res = "0"; // 不要用户看到NaN
    } else if (toFixed || toFixed === 0) { //toFixed为0的时候也应该进行转换
      res = bn.toFixed(toFixed);
    } else {
      res = bn.toString();
    }

    ///
    const max_length = isN(opts.maxLength, undefined);
    if (max_length !== undefined && res.indexOf(".") !== -1) {
      const match_res = res.match(/(.+?)0{1,}$/);
      if (match_res) {
        res = match_res[1];
        res += "0".repeat(Math.max(max_length - res.length, 0));
        if (res.endsWith(".")) {
          res = res.substr(0, res.length - 1);
        }
      }
    }
    ///
    const mask_max_length = isN(opts.maxMaskLength, undefined);
    if (mask_max_length !== undefined) {
      const int_len = res.indexOf(".");
      // 如果小数点可见的情况下
      if (int_len !== -1) {
        if (int_len === mask_max_length) {
          // 12.123 => 2 => 12
          return res.substr(0, mask_max_length);
        } else if (int_len === mask_max_length - 1) {
          // 12.123 ==? 3 => 12
          return res.substr(0, mask_max_length - 1);
        } else if (int_len < mask_max_length) {
          // 12.123 ==? 4 => 12.1
          return res.substr(0, mask_max_length);
        } else {
          const int_bn = bn.integerValue();
          res = int_bn.toString();
        }
      }
      const over_len = res.length - mask_max_length + 1 /* 加上一个单位符号 */;
      if (over_len <= 3) {
        res = bn.div(1e3).toFixed(0) + "K";
      } else if (over_len <= 6) {
        res = bn.div(1e6).toFixed(0) + "M";
      } else if (over_len <= 9) {
        res = bn.div(1e9).toFixed(0) + "G";
      } else {
        // if(over_len<=12)
        res = bn.div(1e12).toFixed(0) + "T";
      }
    }

    return res;
  }
  transform = AmountEulerPipe.transform;
}
