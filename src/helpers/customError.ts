const dict = require(`${process.cwd()}/conf/dict.json`);

/**
 *
 * @param code - Integer
 * @param message - String
 * @constructor
 */
export class CustomError {
    constructor(public code: string, public message?: string) {
        this.code = code;
        this.message = message || this.getMessage();
    }

    /**
     *
     * @returns {*}
     */
    getMessage() {
        try {
            if (this.message) {
                return this.message;
            }
            var intCode = this.code;
            var msg = dict.biz.errors[intCode];
            // if (!msg) {
            //     for (var i in dict.data.biz.errors) {
            //         if (i == intCode) {
            //             msg = dict.data.biz.errors[i];
            //             break;
            //         }
            //     }
            // }
            return msg || "UNKNOWN";
        } catch (e) {
            return "UNKNOWN";
        }
    }

    /**
     *
     * @returns {*}
     */
    toString() {
        return `code=${this.code}, message=${this.message}`;
    }

    /**
     *
     * @returns {{error: {code: *, message: *}}}
     */
    toJSON() {
        var body = {
            code: this.code,
            message: this.message ? this.message : this.getMessage(),
        };
        body.message = body.message || "UNKNOWN";

        return body;
    }
}
