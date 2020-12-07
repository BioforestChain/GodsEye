import * as nodemailer from 'nodemailer'
import { Injectable } from '@bfchain/util'
import { configHelper } from './config/configHelper'
import { logger } from '../logger'
import { RESPONSE_CODE } from '../common'
import { CustomError } from './moduleError/customError'
// import { configHelper } from '../configHelper/configHelper';
// import { CustomError } from '../common/customError';
// import { TemplateType, Template } from '../models/dict/MailTemplate';

@Injectable()
export class MailHelper {
    async setTransporter(option: { hostname: string; port: number; secure: boolean; username: string; password: string }) {
        const { hostname, port, secure, username, password } = option
        const transporter = nodemailer.createTransport({
            host: hostname,
            port,
            secure,
            auth: {
                user: username,
                pass: password,
            },
            tls: {
                rejectUnauthorized: false,
            },
        })
        await transporter.verify()
        //写入配置文件
        const config = configHelper.baseConfig
        config.mail = {
            hostname,
            port,
            username,
            password,
            secure,
        }
        this._transporter = transporter
        configHelper.setBaseConfig(config, true)
    }

    private _transporter = nodemailer.createTransport({
        host: configHelper.mail.hostname,
        port: configHelper.mail.port,
        secure: configHelper.mail.secure,
        auth: {
            user: configHelper.mail.username,
            pass: configHelper.mail.password,
        },
        tls: {
            rejectUnauthorized: false,
        },
    })

    /**
     * 发送验证码邮件
     * @param to
     * @param code
     * @param expirationTime
     */
    async sendVerificationCodeMail(to: string, code: string, expirationTime: string) {
        const subject = `上帝之眼验证码`
        const text = `以下是您的验证码信息:\n验证码: ${code} \n过期时间:${expirationTime}`
        return await this.sendTextMail(to, subject, text)
    }

    /**
     * 发送通知邮件
     * @param to
     * @param text
     */
    async sendNoticeMail(to: string, text: string) {
        if (configHelper.baseConfig.notice.emailEnable === false) return
        try {
            const subject = '上帝之眼通知服务'
            return await this.sendTextMail(to, subject, text)
        } catch (e) {
            logger.error(e)
        }
    }

    /**
     * 发送新增用户时的邮件
     * @param to
     * @param password
     */
    async sendAddUserMail(to: string, password: string) {
        const subject = `欢迎使用上帝之眼`
        const text = `以下是您的初始账号信息:\n账号即您的邮箱地址: ${to} \n密码: ${password}`
        return await this.sendTextMail(to, subject, text)
    }

    /**
     * 发送文本格式的邮件
     * @param {string} to
     * @param {string} subject
     * @param {string} text
     */
    public async sendTextMail(to: string, subject: string, text: string) {
        logger.info(`Message sent: to:${to}, content:${text}`)
        let info
        try {
            info = await this._transporter.sendMail({
                from: configHelper.mail.username,
                to,
                subject,
                text,
            })
        } catch (e) {
            throw new CustomError(RESPONSE_CODE.SEND_MAIL_FAIL, e)
        }

        return info
    }

    /**
     * 发送HTML格式的邮件
     * @param {string} to
     * @param {string} subject
     * @param {string} html
     */
    public async sendHtmlMail(to: string, subject: string, html: string) {
        const info = await this._transporter.sendMail({
            from: configHelper.mail.username,
            to,
            subject,
            html,
        })

        logger.info(`Message sent: ${info.messageId}`)
        return info
        // } catch (err) {
        //     logger.error('Failed to send email')
        // throw new CustomError('failed to send email', err.message)
        // }
    }

    // /**
    //  * 发送模板邮件
    //  * @param {string} to
    //  * @param {string} templateType
    //  * @param {object} params
    //  */
    // public static async sendTemplateMail(to: string, templateType: string, params: object) {
    //     const subject = this.parseString(Template[templateType].subject, params)
    //     const content = this.parseString(Template[templateType].content, params)

    //     // 发送邮件
    //     return await this.sendHtmlMail(to, subject, content)
    // }

    // /**
    //  * 格式化内容
    //  * @param {string} str
    //  * @param {object} params
    //  */
    // private static parseString(str: string, params: object) {
    //     Object.keys(params).forEach(key => {
    //         str = str.replace(new RegExp(`{{${key}}}`, 'g'), params[key])
    //     })

    //     return str
    // }
}

// export { TemplateType }
