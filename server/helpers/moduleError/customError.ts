import { RESPONSE_CODE } from '../../common'
export class CustomError {
    constructor(public code: RESPONSE_CODE, public message?: string) {
        this.code = code
        this.message = message || ''
    }
}
