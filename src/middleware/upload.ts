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
        logger.error(`upload err:${e}`);
        // throw e;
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

export const packageUploadMiddleware = body(packageOptions);
export const insertNodeInfosMiddleware = body(insertNodeInfosOptions);
export const setNodesAdminsMiddleware = body(setNodesAdminsOptions);
