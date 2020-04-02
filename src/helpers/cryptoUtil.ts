import * as crypto from "crypto";
import * as fs from 'fs';

class CryptoUtil {
    aesEncrypt(data: Uint8Array, key: Uint8Array) {
        const cipher = crypto.createCipher("aes192", key);
        let crypted = cipher.update(data as any, "utf8", "hex"); // fixme
        crypted += cipher.final("hex");
        return crypted;
    }

    aesDecrypt(encrypted: Uint8Array, key: Uint8Array) {
        try {
            const decipher = crypto.createDecipher("aes192", key);
            let decrypted = decipher.update(encrypted, "hex", "utf8");
            decrypted += decipher.final("utf8");
            return decrypted;
        } catch (err) {
            return;
        }
    }

    aes256Encrypt(data: string, key: string, version: number) {
        if (!data) return "";
        const dataBuffer = Buffer.from(data);
        switch (version) {
            case 1:
                const iv = crypto.randomBytes(16);
                const pwd_uint8 = new Uint8Array(
                    crypto
                        .createHash("sha256")
                        .update(key)
                        .digest().buffer,
                );
                const encipher = crypto.createCipheriv("AES-256-CTR", pwd_uint8, iv);
                return Buffer.concat([
                    new Uint8Array([1]),
                    iv,
                    encipher.update(dataBuffer),
                ]).toString("base64");
            default:
                return "";
        }
    }

    aes256Decrypt(encrypted: string, key: string) {
        if (!encrypted) return "";
        const dataBuffer = Buffer.from(encrypted, "base64");
        const version = dataBuffer[0];
        switch (version) {
            case 1:
                const iv = dataBuffer.slice(1, 17);
                // iv = iv || Buffer.alloc(16, 0)
                const pwd_uint8 = new Uint8Array(
                    crypto
                        .createHash("sha256")
                        .update(key)
                        .digest().buffer,
                );
                const clearEncoding = "utf8";
                const cipherEncoding = "binary";
                const decipher = crypto.createDecipheriv("AES-256-CTR", pwd_uint8, iv);
                return decipher.update(dataBuffer.slice(17), cipherEncoding, clearEncoding);
            default:
                return "";
        }
    }

    md5Crypto(data: string) {
        const hash = crypto.createHash("md5");
        hash.update(data);
        return hash.digest("hex");
    }

    /**
     * 计算文件hash
     * @param {*} file
     * @param {*} algo md5, sha1, sha256...
     */
    hash(file: fs.PathLike, algo: string = 'md5') {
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

export const cryptoUtil = new CryptoUtil();
