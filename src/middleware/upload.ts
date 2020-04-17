import body from "koa-body";
import * as path from "path";
import { Context } from "koa";
import * as fs from "fs";

const koaBodyOptions: body.IKoaBodyOptions = {
    multipart: true,
    formidable: {
        uploadDir: path.join(process.cwd(), "./packages"),
        keepExtensions: true,
        maxFileSize: 300 * 1024 * 1024,
        multiples: true,
        hash: "md5",
    },
    onError: (e: Error, ctx: Context) => {
        if (ctx.request.files) {
            for (const filename in ctx.request.files) {
                const file = ctx.request.files[filename];
                fs.unlink(file.path, e => {
                    throw e;
                });
            }
        }
        throw new Error(e.message);
    },
};
export const uploadMiddleware = body(koaBodyOptions);
