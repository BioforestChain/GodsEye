import body from 'koa-body'
import * as path from 'path'
import { Context } from 'koa'
import * as fs from 'fs'
import { logger } from '../logger'
import { RESPONSE_CODE } from '../common'
import { BadRequestError } from '../helpers/moduleError/customError'
const fileSavePath = path.join(process.cwd(), './tmp')

const packageOptions: body.IKoaBodyOptions = {
    multipart: true,
    formidable: {
        uploadDir: fileSavePath,
        keepExtensions: true,
        maxFileSize: 1024 * 1024 * 1024,
        multiples: true,
        hash: 'md5',
        onFileBegin: () => {
            if (!fs.existsSync(fileSavePath)) fs.mkdirSync(fileSavePath)
        },
    },
    onError: (e: Error, ctx: Context) => {
        //貌似不管用
        // if (ctx.request.files) {
        //     for (const filename in ctx.request.files) {
        //         const file = ctx.request.files[filename];
        //         fs.unlink(file.path, e1 => {
        //             throw e1;
        //         });
        //     }
        // }
        throw e
    },
}

const insertNodeInfosOptions: body.IKoaBodyOptions = {
    multipart: true,
    formidable: {
        uploadDir: fileSavePath,
        keepExtensions: true,
        maxFileSize: 100 * 1024 * 1024,
        multiples: false,
        onFileBegin: () => {
            if (!fs.existsSync(fileSavePath)) fs.mkdirSync(fileSavePath)
        },
    },
}

const setNodesAdminsOptions: body.IKoaBodyOptions = {
    multipart: true,
    formidable: {
        uploadDir: fileSavePath,
        keepExtensions: true,
        maxFileSize: 100 * 1024 * 1024,
        multiples: false,
        onFileBegin: () => {
            if (!fs.existsSync(fileSavePath)) fs.mkdirSync(fileSavePath)
        },
    },
}

const addChainOptions: body.IKoaBodyOptions = {
    multipart: true,
    formidable: {
        uploadDir: fileSavePath,
        keepExtensions: true,
        maxFileSize: 10 * 1024 * 1024,
        multiples: true,
        onFileBegin: () => {
            if (!fs.existsSync(fileSavePath)) fs.mkdirSync(fileSavePath)
        },
    },
    onError: (e, ctx) => {
        throw new BadRequestError(ctx as KoaContext, RESPONSE_CODE.FILE_UPLOAD_FAIL, e.message)
    },
}

// const addIdentityOptions: body.IKoaBodyOptions = {
//     multipart: true,
//     formidable: {
//         uploadDir: fileSavePath,
//         keepExtensions: true,
//         maxFileSize: 10 * 1024 * 1024,
//         multiples: false,
//         onFileBegin: () => {
//             if (!fs.existsSync(fileSavePath)) fs.mkdirSync(fileSavePath)
//         },
//     },
// }

// const addNodeOptions: body.IKoaBodyOptions = {
//     multipart: true,
//     formidable: {
//         uploadDir: fileSavePath,
//         keepExtensions: true,
//         maxFileSize: 10 * 1024 * 1024,
//         multiples: false,
//         onFileBegin: () => {
//             if (!fs.existsSync(fileSavePath)) fs.mkdirSync(fileSavePath)
//         },
//     },
// }

async function bodyPlus(option: body.IKoaBodyOptions, ctx: KoaContext, next: KoaNext) {
    try {
        await body(option)(ctx, next)
    } catch (e) {
        if (ctx.request.files) {
            for (const filename in ctx.request.files) {
                const file = ctx.request.files[filename]
                logger.info(`apiTag:${ctx.apiTag}, delete upload file ${file.path}`)
                if (fs.existsSync(file.path)) fs.unlinkSync(file.path)
            }
        }
        throw e
    }
}

export const uploadMiddlewareManager = async (ctx: KoaContext, next: KoaNext) => {
    const apiTag = ctx.apiTag
    switch (apiTag) {
        case 'ADD_CHAIN': {
            await bodyPlus(addChainOptions, ctx, next)
            break
        }
        // case 'ADD_IDENTITY_BATCH':{
        //     await bodyPlus(addIdentityOptions, ctx, next)
        //     break
        // }
        // case "ADD_NODE_BATCH":{
        //     await bodyPlus(addNodeOptions, ctx, next)
        //     break
        // }
        default: {
            await next()
        }
    }
}
//     if (method === 'POST') {
//         if (targetUrl === '/api/admin/upload') await packageUploadMiddleware(ctx, next)
//         else if (targetUrl === '/api/admin/nodeInfo/upload') await insertNodeInfosMiddleware(ctx, next)
//         else if (targetUrl === '/api/admin/nodeAdmin/upload') await setNodesAdminsMiddleware(ctx, next)
//         else {
//             await next()
//         }
//     } else {
//         await next()
//     }
// }
