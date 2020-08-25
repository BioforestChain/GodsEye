import { Pipe, PipeTransform } from "@angular/core";
import * as moment from 'moment'

/**
 * @program 日期格式化
 * @return (String) 格式化后的时间文本.
 * @parameter
 *     timestamp        (number | Date)时间戳或Date
 *     formatStr        (string) 格式化规则
 *     格式化规则：
 *        年(y) 可以用 1-4 个占位符
 *        月(M)、日(d)、小时(h)、分(m)、秒(s)、季度(q) 可以用 1-2 个占位符，
 *        毫秒(S)、季节(E)、星期(W) 只能用 1 个占位符
 *        例子：
 *        "yyyy-MM-dd hh:mm:ss.S 星期W E"  ->  "2016-06-20 08:09:04.423 星期一 夏"
 *        "yyyy-M-d h:m:s.S"  ->  "2016-6-20 8:9:4.18"
 * @author Chuck.迟海
 * @date 2019-06-27
 */
@Pipe({
  name: "dateFormat",
})
export class DateFormatPipe implements PipeTransform {
  transform(timestamp: number | Date | string, formatStr: string = "YYYY-MM-DD") {
    return moment(timestamp).format(formatStr);
  }
}
