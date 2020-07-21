import { Injectable } from '@bfchain/util'
import * as uuid from 'uuid'

@Injectable()
export class RandomStringHelper {
    public uidNamespace: string = '00000000-0000-0000-0000-000000000000'
    private _lowercases: string = ''
    private _capitals: string = ''
    private _numbers: string = ''
    private __generalChars: string = ''
    constructor() {
        for (let i = 48; i <= 57; i++) {
            this._numbers += String.fromCharCode(i)
            this.__generalChars += String.fromCharCode(i)
        }
        for (let i = 65; i <= 90; i++) {
            this._capitals += String.fromCharCode(i)
            this.__generalChars += String.fromCharCode(i)
        }
        for (let i = 97; i <= 122; i++) {
            this._lowercases += String.fromCharCode(i)
            this.__generalChars += String.fromCharCode(i)
        }
    }

    generateUidByEmail(email: string) {
        return uuid.v3(email, this.uidNamespace)
    }

    generateVerificationCode(length: number = 6) {
        let result = ''
        for (let i = 0; i < length; i++) {
            const randomIndex = Math.floor(Math.random() * this.__generalChars.length)
            result += this.__generalChars[randomIndex]
        }
        return result
    }

    generateRandomPassword(length: number) {
        const lessLength = 6
        if (!Number.isInteger(length) || length < lessLength) length = lessLength
        const avagCount = Math.floor(length / 3)
        const residueCount = length - avagCount * 2
        let charArr = []
        let result = ''
        for (let i = 0; i < avagCount; i++) {
            const randomIndex = Math.floor(Math.random() * this._numbers.length)
            charArr.push(this._numbers[randomIndex])
        }
        for (let i = 0; i < avagCount; i++) {
            const randomIndex = Math.floor(Math.random() * this._capitals.length)
            charArr.push(this._capitals[randomIndex])
        }
        for (let i = 0; i < residueCount; i++) {
            const randomIndex = Math.floor(Math.random() * this._lowercases.length)
            charArr.push(this._lowercases[randomIndex])
        }
        while (charArr.length) {
            const randomIndex = Math.floor(Math.random() * charArr.length)
            result += charArr.splice(randomIndex, 1)[0]
        }
        return result
    }
}
