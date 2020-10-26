import { Pipe, PipeTransform } from "@angular/core";
import * as moment from 'moment'

@Pipe({
  name: "dateFormat",
})
export class DateFormatPipe implements PipeTransform {
  transform(timestamp: number | Date | string, formatStr: string = "YYYY-MM-DD") {
    return moment(timestamp).format(formatStr);
  }
}
