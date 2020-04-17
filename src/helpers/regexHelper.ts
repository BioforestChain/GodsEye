import { cacheGetter, Injectable } from "@bfchain/util";

@Injectable()
export class RegexHelper {
    constructor() {}

    @cacheGetter
    get regexObject() {
        return {
            version: /^v?\d(\d?){2}(\.\d(\d?){2}){2}$/i,
        };
    }
}
