import fs from 'fs-extra';
import path from 'path';
import * as crypto from "crypto";

const BASE_PATH = 'packages';

export class File {

    /**
     * 保存文件
     * @param {fs.PathLike} src
     * @param {string} dir
     * @param {string} fileName
     * @returns {string}
     */
    public static save(src: fs.PathLike, dir: string, fileName: string): string {
        const fileDir = BASE_PATH + '/' + dir;

        if (!fs.existsSync(fileDir)) {
            fs.mkdirsSync(fileDir);
        }

        const filePath = fileDir + '/' + fileName;
        const destPath = path.join(process.cwd(), filePath);
        // fs.renameSync(file.path, newPath);
        fs.copyFileSync(src, destPath);

        return filePath.substring(5);
    }

    /**
     * 获取下载路径
     * @param {string} filePath
     * @returns {string}
     */
    public static getDownloadPath(filePath: string): string {
        const fullPath = path.join(process.cwd(), BASE_PATH + filePath);
        if (!fs.existsSync(fullPath)) {
            throw new Error('file not found');
        }

        return BASE_PATH + filePath;
    }

    /**
     * 删除文件
     * @param {string} filePath
     */
    public static delete(filePath: string) {
        const fullPath = path.join(process.cwd(), BASE_PATH + filePath);
        if (!fs.existsSync(fullPath)) {
            throw new Error('file not found');
        }

        fs.unlinkSync(fullPath);
    }

    /**
     * 获取文件信息
     * @param {string} filePath
     */
    public static async getInfo(filePath: string) {
        const fullPath = path.join(process.cwd(), BASE_PATH + filePath);
        if (!fs.existsSync(fullPath)) {
            throw new Error('file not found');
        }

        const { size } = fs.statSync(fullPath);
        const hash = await this.hash(fullPath);

        return { hash, size };
    }

    /**
     * 计算文件hash
     * @param {*} file
     * @param {*} algo md5, sha1, sha256...
     */
    public static hash(file: fs.PathLike, algo: string = 'md5') {
        return new Promise((resolve, reject) => {
            // fs.createReadStream(file)
            //     .on('error', error => reject(error))
            //     .pipe(crypto.createHash(algo).setEncoding('hex'))
            //     .once('finish', function () {
            //         resolve(this.read());
            //     });

            let hash = crypto.createHash(algo);
            const rs = fs.createReadStream(file);
            rs.on("data", chunk => {
                hash.update(chunk);
            });
            rs.on("end", () => {
                resolve(hash.digest("hex"));
            });
        });
    }
}