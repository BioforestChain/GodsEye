import { Pipe, PipeTransform } from "@angular/core";

export type ByteUnit = "B" | "KB" | "MB" | "GB" | "TB";

@Pipe({
  name: "bytes",
})
export class BytesPipe implements PipeTransform {
  static formats: { [key: string]: { max: number; prev?: ByteUnit } } = {
    B: { max: 1024 },
    KB: { max: Math.pow(1024, 2), prev: "B" },
    MB: { max: Math.pow(1024, 3), prev: "KB" },
    GB: { max: Math.pow(1024, 4), prev: "MB" },
    TB: { max: Number.MAX_SAFE_INTEGER, prev: "GB" },
  };

  static transform(
    input: any,
    opption: {
      decimal: number;
      from: ByteUnit;
      to?: ByteUnit;
      unitClass?: string;
    } = { decimal: 0, from: "B" },
  ): any {
    if (
      !(
        isNumberFinite(input) &&
        isNumberFinite(opption.decimal) &&
        isInteger(opption.decimal) &&
        isPositive(opption.decimal)
      )
    ) {
      return input;
    }

    let bytes = input;
    let unit = opption.from;
    while (unit !== "B") {
      bytes *= 1024;
      unit = BytesPipe.formats[unit].prev!;
    }

    if (opption.to) {
      const format = BytesPipe.formats[opption.to];

      const result = toDecimal(BytesPipe.calculateResult(format, bytes), opption.decimal);

      return BytesPipe.formatResult(result, opption.to, opption.unitClass);
    }

    for (var key in BytesPipe.formats) {
      const format = BytesPipe.formats[key];
      if (bytes < format.max) {
        const result = toDecimal(BytesPipe.calculateResult(format, bytes), opption.decimal);
        return BytesPipe.formatResult(result, key, opption.unitClass);
      }
    }
  }
  transform(
    input: any,
    opption: {
      decimal: number;
      from: ByteUnit;
      to?: ByteUnit;
      unitClass?: string;
    } = { decimal: 0, from: "B" },
  ) {
    return BytesPipe.transform(input, opption);
  }

  static formatResult(result: number, unit: string, unitClass?: string): string {
    if (unitClass) {
      return `${result}<a class='${unitClass}'>${unit}</a>`;
    } else {
      return `${result}${unit}`;
    }
  }

  static calculateResult(format: { max: number; prev?: ByteUnit }, bytes: number) {
    const prev = format.prev ? BytesPipe.formats[format.prev] : undefined;
    return prev ? bytes / prev.max : bytes;
  }
}
function isNumber(value: any): value is number {
  return typeof value === "number";
}
function isNumberFinite(value: any): value is number {
  return isNumber(value) && isFinite(value);
}
function isPositive(value: number): boolean {
  return value >= 0;
}
function isInteger(value: number): boolean {
  // No rest, is an integer
  return value % 1 === 0;
}
function toDecimal(value: number, decimal: number): number {
  const d = Math.pow(10, decimal);
  return Math.round(value * d) / d;
}
