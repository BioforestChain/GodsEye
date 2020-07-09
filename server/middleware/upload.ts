import body from "koa-body";
import * as path from "path";
import { Context } from "koa";
import * as fs from "fs";
import { logger } from "../logger";
import { STATUS_CODE } from "../common";
const fileSavePath = path.join(process.cwd(), "./tmp");

const packageOptions: body.IKoaBodyOptions = {
    multipart: true,
    formidable: {
        uploadDir: fileSavePath,
        keepExtensions: true,
        maxFileSize: 1024 * 1024 * 1024,
        multiples: true,
        hash: "md5",
        onFileBegin: () => {
            if (!fs.existsSync(fileSavePath)) fs.mkdirSync(fileSavePath);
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
        throw e;
    },
};

const insertNodeInfosOptions: body.IKoaBodyOptions = {
    multipart: true,
    formidable: {
        uploadDir: fileSavePath,
        keepExtensions: true,
        maxFileSize: 100 * 1024 * 1024,
        multiples: false,
        onFileBegin: () => {
            if (!fs.existsSync(fileSavePath)) fs.mkdirSync(fileSavePath);
        },
    },
    onError: (e: Error, ctx: Context) => {
        throw e;
    },
};

const setNodesAdminsOptions: body.IKoaBodyOptions = {
    multipart: true,
    formidable: {
        uploadDir: fileSavePath,
        keepExtensions: true,
        maxFileSize: 100 * 1024 * 1024,
        multiples: false,
        onFileBegin: () => {
            if (!fs.existsSync(fileSavePath)) fs.mkdirSync(fileSavePath);
        },
    },
    onError: (e: Error, ctx: Context) => {
        throw e;
    },
};

const packageUploadMiddleware = body(packageOptions);
const insertNodeInfosMiddleware = body(insertNodeInfosOptions);
const setNodesAdminsMiddleware = body(setNodesAdminsOptions);

export const uploadMiddlewareManager = async (ctx: KoaContext, next: KoaNext) => {
    const targetUrl = ctx.originalUrl;
    const method = ctx.method;
    if (method === "POST") {
        if (targetUrl === "/api/admin/upload") await packageUploadMiddleware(ctx, next);
        else if (targetUrl === "/api/admin/nodeInfo/upload") await insertNodeInfosMiddleware(ctx, next);
        else if (targetUrl === "/api/admin/nodeAdmin/upload") await setNodesAdminsMiddleware(ctx, next);
        else {
            await next();
        }
    } else {
        await next();
    }
};
