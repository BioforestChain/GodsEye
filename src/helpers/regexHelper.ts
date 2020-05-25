import { cacheGetter, Injectable } from "@bfchain/util";

@Injectable()
export class RegexHelper {
    constructor() {}

    @cacheGetter
    get regexObject() {
        return {
            version: /^v?\d(\d?){2}(\.\d(\d?){2}){2}$/i,

            httpRange: /^bytes=([0-9]+)-/,
        };
    }

    getHttpRangeStart(range: string | undefined) {
        if (!range) return 0;
        const regResult = this.regexObject.httpRange.exec(range);
        const startPos = regResult && regResult[1] ? regResult[1] : 0;
        return Number(startPos);
    }
}
