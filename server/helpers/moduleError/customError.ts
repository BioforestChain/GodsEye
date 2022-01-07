import { RESPONSE_CODE, HTTP_STATUS_CODE } from '../../common'
export class CustomError {
    constructor(public code: RESPONSE_CODE, public message?: string) {
        this.code = code
        this.message = message || ''
    }
}
export class BadRequestError extends CustomError {
    constructor(ctx: KoaContext, public code: RESPONSE_CODE, public message?: string) {
        super(code, message)
        ctx.status = HTTP_STATUS_CODE.BAD_REQUEST
    }
}
