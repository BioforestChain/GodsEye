import body from "koa-body";
import * as path from "path";
import { Context } from "koa";
import * as fs from "fs";
const fileSavePath = path.join(process.cwd(), "./packages");

const koaBodyOptions: body.IKoaBodyOptions = {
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
export const uploadMiddleware = body(koaBodyOptions);
