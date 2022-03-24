import { wrapResult } from "../helpers/wrapResult";
import { Injectable, bindThis } from "@bfchain/util";
import { BaseUtil } from "../helpers/utils/baseUtil";
import * as path from "path";
import * as fs from "fs";
import { LogOpHelper } from "../helpers/logOpHelper";
import { cryptoUtil } from "../helpers/utils/cryptoUtil";
import { logger } from "../logger";
import { baseUtil } from "../helpers/utils";
import { NodeDB } from "../db/nodeDB";
import { format } from "util";
import { AuthorizationKeyDB } from "../db/authorizationKeyDB";
import { GensisBlockInfoDB } from "../db/gensisBlockInfoDB";
import { ChainDataAnalysisResultDB } from "../db/chainDataAnalysisResultDB";
import { VersionDB } from "../db/versionDB";
import { UserDB } from "../db/userDB";
import { coreHelper, licenseHelper } from "../helpers/coreFactory";
import { RESPONSE_CODE, ROLE, VERSION_USE, IMPORT_STATUS, ANALYZE_CHAIN_DATA_FUNCTION_NAME, AUTHORIZE_STATUS, VERSION_TYPE } from "../common";
import { CacheHelper } from "../helpers/cacheHelper";
import { NodeManageConfigDB } from "../db/nodeManageConfigDB";
import { CustomError, BadRequestError } from "../helpers/moduleError/customError";
import { NODE_MANAGE_DEFAULT_CONFIG, NODE_CONFIG_VERSION } from "../helpers/nodeManageDefaultConfig";
import { configHelper } from "../helpers/config/configHelper";
import { MongoTools } from "../helpers/mongoTools";
import { ChainDataQueryApi } from "../helpers/chainDataQuery/chainDataQueryApi";
import { OperationalHelper } from "../helpers/operationalHelper";
import { SetApiTag } from "../helpers/apiTagHelper";
import { NodeIdentityDB } from "../db/NodeIdentityDB";
import { AuthorizeRecordDB } from "../db/authorizeRecordDB";
import { AuthorizingNode } from "../helpers/authorizingNode";
import { NodeMonitor } from "../helpers/nodeMonitor/nodeMonitor";

@Injectable()
export class LocalOp {
    constructor(
        private __logOpHelper: LogOpHelper,
        private __gensisBlockInfoDB: GensisBlockInfoDB,
        private __nodeIdentityDB: NodeIdentityDB,
        private __userDB: UserDB,
        private __authorizationKeyDB: AuthorizationKeyDB,
        private __authorizeRecordDB: AuthorizeRecordDB,
        private __versionDB: VersionDB,
        private __nodeManageConfigDB: NodeManageConfigDB,
        private __baseUtil: BaseUtil,
        private __cacheHelper: CacheHelper,
        private __mongoTools: MongoTools,
        private __chainDataQueryApi: ChainDataQueryApi,
        private __chainDataAnalysisResultDB: ChainDataAnalysisResultDB,
        private __operationalHelper: OperationalHelper,
        private __authorizingNode: AuthorizingNode,
        private __nodeDB: NodeDB,
        private __nodeMonitor: NodeMonitor
    ) {}

    /**
     * 添加链
     * @param ctx
     */
    @SetApiTag("ADD_CHAIN")
    async addChain(ctx: KoaContext<"ADD_CHAIN">) {
        try {
            const genesisBlockFile = ctx.request.files!["genesisBlock"];
            const licenseFile = ctx.request.files!["license"];
            const genesisBlockString = fs.readFileSync(genesisBlockFile.path, "utf-8");
            const licenseString = fs.readFileSync(licenseFile.path, "utf-8");
            let genesisBlockJson;
            let licenseJson;
            try {
                genesisBlockJson = JSON.parse(genesisBlockString);
                licenseJson = JSON.parse(licenseString);
            } catch (e) {
                throw new CustomError(RESPONSE_CODE.CHAIN_CHECK_FAIL, e as string);
            }
            if (genesisBlockJson.signature) {
                const isExist = await this.__gensisBlockInfoDB.isChainExist(genesisBlockJson.signature);
                if (isExist) throw new CustomError(RESPONSE_CODE.CHAIN_ALREADY_EXIST);
            }
            try {
                const bfchainCore = coreHelper.getBfchainCore(genesisBlockJson);
                const genesisBlock = await bfchainCore.block.recombineBlock(genesisBlockJson);

                const factory = bfchainCore.block.getBlockFactoryFromHeight(genesisBlock.height);
                await factory.verify(genesisBlock);
                licenseHelper.verify(licenseJson, bfchainCore.keypairHelper);
                licenseHelper.isMatch(licenseJson, genesisBlockJson);
            } catch (e) {
                throw new CustomError(RESPONSE_CODE.CHAIN_CHECK_FAIL, e as string);
            }

            const uid = ctx.userInfo!.uid;

            // const doc = new this.__gensisBlockInfoDB.model({ gensisBlock: genesisBlockJson, license: licenseJson, creator: uid })
            // await doc.save()
            const now = new Date();
            //这种新增方式不会检查schema,防止pc端改变结构后这里插入失败
            await this.__gensisBlockInfoDB.model.collection.insertOne({
                gensisBlock: genesisBlockJson,
                license: licenseJson,
                creator: uid,
                createdAt: now,
                updatedAt: now,
            });
            const configExistInfo = await this.__nodeManageConfigDB.model
                .findOne(
                    {
                        gensisBlockSignature: genesisBlockJson.signature,
                        name: "default",
                    },
                    { _id: 1 }
                )
                .lean();
            //配置可能没删干净,这时候就不修改了
            if (!configExistInfo) {
                const configDoc = new this.__nodeManageConfigDB.model({
                    gensisBlockSignature: genesisBlockJson.signature,
                    name: "default",
                    config: NODE_MANAGE_DEFAULT_CONFIG,
                });
                await configDoc.save();
            }

            //存到数据库,然后删除
            for (const filename in ctx.request.files) {
                const file = (ctx.request.files as any)[filename];
                logger.info(`apiTag:${ctx.apiTag}, delete upload file ${file.path}`);
                if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
            }

            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `添加链操作成功: signature: ${genesisBlockJson.signature}, magic: ${genesisBlockJson.magic}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `添加链操作失败: ${(err as any).message as string}`);
            throw err;
        }
    }

    @SetApiTag("GET_CHAIN")
    async getChainInfo(ctx: KoaContext<"GET_CHAIN">) {
        const { gensisBlockSignature } = ctx.request.query;
        const info = await this.__gensisBlockInfoDB.model.findOne(
            { "gensisBlock.signature": gensisBlockSignature },
            { _id: 0, "gensisBlock.asset.genesisAsset": 1 }
        );
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, info);
    }

    /**
     * 查看链列表
     * @param ctx
     */
    @SetApiTag("GET_CHAIN_LIST")
    async getChainList(ctx: KoaContext<"GET_CHAIN_LIST">) {
        const query: {
            offset?: number;
            limit?: number;
            "gensisBlock.signature"?: object;
        } = Object.assign({}, ctx.request.query);
        const { role, bindingGensisBlockSignatures } = ctx.userInfo!;
        //除了超管,其他人只能看到自己绑定的链
        if (role !== ROLE.SUPER_ADMIN) {
            query["gensisBlock.signature"] = { $in: bindingGensisBlockSignatures };
        }
        const offset = Number.isInteger(parseInt(query.offset as any)) ? parseInt(query.offset as any) : 0;
        const limit = Number.isInteger(parseInt(query.limit as any)) ? parseInt(query.limit as any) : 10;
        delete query["offset"];
        delete query["limit"];
        const infos = await this.__gensisBlockInfoDB.getChainList(query, { createdAt: -1 }, offset, limit);
        for (let info of infos) {
            console.log({ bindingGensisBlockSignatures: info.gensisBlockSignature, role: { $in: [ROLE.ADMIN, ROLE.OPERATION] } })
            const users = await this.__userDB.model
                .find({ bindingGensisBlockSignatures: info.gensisBlockSignature, role: { $in: [ROLE.ADMIN, ROLE.OPERATION] } }, { _id: 0, email: 1, name: 1 })
                .lean();
                console.log(users.length)
            info.manager = users;
        }
        const count = await this.__gensisBlockInfoDB.getCounts(query);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, { count, infos });
    }

    /**
     * 删除链
     * @param ctx
     */
    @SetApiTag("DELETE_CHAIN")
    async deleteChain(ctx: KoaContext<"DELETE_CHAIN">) {
        try {
            const { gensisBlockSignature } = ctx.request.body;
            await this.__nodeManageConfigDB.dbDelete({ gensisBlockSignature: gensisBlockSignature });
            const result = await this.__gensisBlockInfoDB.dbDelete({ "gensisBlock.signature": gensisBlockSignature });
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);

            this.__logOpHelper.logOp(ctx, `删除链操作成功: ${gensisBlockSignature}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `删除链操作失败: ${(err as any).message}`);
            throw err;
        }
    }

    /**
     * 获取链的自定义配置
     * @param ctx
     */
    @SetApiTag("GET_CHAIN_CUSTOM_CONFIG")
    async getChainCustomConfig(ctx: KoaContext<"GET_CHAIN_CUSTOM_CONFIG">) {
        const { gensisBlockSignature, name } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        let result = await this.__nodeManageConfigDB.model
            .findOne({ gensisBlockSignature, name }, { _id: 0, gensisBlockSignature: 1, name: 1, config: 1, version: 1 })
            .lean();
        if (!result || !result.version || result.version < NODE_CONFIG_VERSION) {
            //更新数据
            const newDoc = {
                gensisBlockSignature,
                name,
                config: NODE_MANAGE_DEFAULT_CONFIG,
                version: NODE_CONFIG_VERSION,
            };
            await this.__nodeManageConfigDB.model.updateOne({ gensisBlockSignature, name }, newDoc, { upsert: true });
            result = newDoc as any;
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result);
    }

    /**
     * 设置链的自定义配置
     * @param ctx
     */
    @SetApiTag("SET_CHAIN_CUSTOM_CONFIG")
    async setChainCustomConfig(ctx: KoaContext<"SET_CHAIN_CUSTOM_CONFIG">) {
        try {
            const { gensisBlockSignature, name, config } = ctx.request.body;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const result = await this.__nodeManageConfigDB.model.findOne({ gensisBlockSignature, name }, { _id: 0, config: 1 });
            if (!result) throw new BadRequestError(ctx, RESPONSE_CODE.CHAIN_CUSTOM_CONFIG_NOT_EXIST);
            this.__baseUtil.mergeO2ToO1(result.config, config);
            await this.__nodeManageConfigDB.model.updateOne({ gensisBlockSignature, name }, { $set: { config: result.config } });
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `设置链的自定义配置操作成功: ${gensisBlockSignature} \n ${format(config)}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `设置链的自定义配置操作失败: ${(err as any).message}`);
            throw err;
        }
    }

    /**
     * 绑定链
     * @param ctx
     */
    @SetApiTag("BIND_CHAIN")
    async bindChainBatch(ctx: KoaContext<"BIND_CHAIN">) {
        try {
            const { bindData } = ctx.request.body;
            const { role } = ctx.userInfo!;
            const emails = Object.keys(bindData);
            // const chainss: string[][] = Object.values(bindData)
            const users = await this.__userDB.model.find({ email: { $in: emails } }, { _id: 0, email: 1, role: 1, bindingGensisBlockSignatures: 1 });
            if (role !== ROLE.SUPER_ADMIN) throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED);
            for (const user of users) {
                if (user.role !== ROLE.ADMIN && user.role !== ROLE.OPERATION) {
                    throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED, `${user.email} should be admin or operation`);
                }
            }
            const userInfos: any[] = [];
            //删除不存在的gensisBlockSignature
            const existChains = await this.__gensisBlockInfoDB.model.find({}, { _id: 0, "gensisBlock.signature": 1 }).lean();
            const gensisBlockSignatures = [];
            for (const chain of existChains) {
                gensisBlockSignatures.push(chain.gensisBlock.signature);
            }
            for (let email in bindData) {
                const chains = new Set<string>(bindData[email]);
                for (let chain of chains) {
                    if (!gensisBlockSignatures.includes(chain)) chains.delete(chain);
                }
                const newUserInfo = await this.__userDB.model
                    .findOneAndUpdate({ email }, { $set: { bindingGensisBlockSignatures: [...chains] } }, { new: true })
                    .lean();
                if (newUserInfo) userInfos.push(newUserInfo);
            }
            //打该死的日志
            this.__operationalHelper
                .generateChainTagsByBindingGensisBlockSignatures(userInfos)
                .then(() => {
                    this.__logOpHelper.changeManager(ctx, userInfos);
                })
                .catch((e) => {
                    logger.error(e);
                });
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `绑定链操作失败: ${(err as any).message}`);
            throw err;
        }
    }

    /**
     * 获取版本信息
     */
    @SetApiTag("GET_VERSION")
    async getVersion(ctx: KoaContext<"GET_VERSION">) {
        const { os, use, version, gensisBlockSignature } = ctx.request.query;
        const versionInfo = await this.__versionDB.getVersion(version, use, os, gensisBlockSignature);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, versionInfo);
    }

    /**
     * 获取最新版本信息
     */
    @SetApiTag("GET_LATEST_VERSION")
    async getLatestVersion(ctx: KoaContext<"GET_LATEST_VERSION">) {
        const { os, use, gensisBlockSignature } = ctx.request.query;
        const versionInfo = await this.__versionDB.getLatestVersionWithOutDeploy(use, os, gensisBlockSignature);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, versionInfo);
    }

    /**
     * 上传安装包
     */
    @SetApiTag("UPLOAD_PACKAGE")
    async postPackage(ctx: KoaContext<"UPLOAD_PACKAGE">) {
        let fileSaveRootPath = "";
        try {
            const { version, packageType, os, use, versionType, content, height, gensisBlockSignature } = ctx.request.body;
            const _use = Number(use);
            const useDir = _use === VERSION_USE.UPGRADE ? "upgrade" : "bfchain";
            if (_use === VERSION_USE.BFCHAIN && !gensisBlockSignature) {
                throw new BadRequestError(ctx, RESPONSE_CODE.COMMON_REQUEST_ARGS_UNQUALIFIED, `gensisBlockSignature should be a string`);
            }
            const versionFormatStr = this.__baseUtil.getVersion(version);
            let chainTag = "";
            if (gensisBlockSignature) chainTag = await this.__gensisBlockInfoDB.getChainTagBySignature(gensisBlockSignature);
            fileSaveRootPath = path.join(process.cwd(), `/packages/${os}/${useDir}${_use === VERSION_USE.UPGRADE ? "" : "/" + chainTag}/${versionFormatStr}/`);
            const packageSavePath = path.join(fileSaveRootPath, "./package");
            const pictureSavePath = path.join(fileSaveRootPath, "./picture");
            const { name } = ctx.userInfo!;
            if (_use === VERSION_USE.BFCHAIN && !this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const versionNumber = this.__baseUtil.getVersionNumber(version);
            const isExistVersion = await this.__versionDB.model.findOne(
                { os, use, versionNumber, gensisBlockSignature, versionType },
                { _id: false, versionNumber: 1 }
            );
            if (isExistVersion) throw new BadRequestError(ctx, RESPONSE_CODE.VERSION_ALREADY_EXIST, `version:${version} use:${use} os:${os} already exist`);
            const packageFiles = ctx.request.files!["packageFiles"];
            const pictures = ctx.request.files!["pictures"] as any;
            const errorFiles = [];
            const files = [];
            let totalSize = 0;
            if (!fs.existsSync(packageSavePath)) fs.mkdirSync(packageSavePath, { recursive: true });
            if (!fs.existsSync(pictureSavePath)) fs.mkdirSync(pictureSavePath, { recursive: true });

            if (packageFiles instanceof Array) {
                if (packageFiles.length > 1) {
                    throw new BadRequestError(ctx, RESPONSE_CODE.PACKAGE_FILE_ILLEGAL, `can not upload muti package`);
                }
                const packageFile = packageFiles[0];
                if (!packageFile.name) {
                    throw new BadRequestError(ctx, RESPONSE_CODE.PACKAGE_FILE_ILLEGAL, `packageFile name is undefined`);
                }
                const filenameSuffix = this.__baseUtil.getFilenameSuffix(packageFile.name);

                const packageSaveName = `${VERSION_TYPE[versionType]}_` + packageFile.name;

                if (filenameSuffix !== "zip") errorFiles.push(packageSaveName);
                fs.renameSync(packageFile.path, path.join(packageSavePath, packageSaveName));
                files.push({ size: packageFile.size, hash: packageFile.hash!, name: packageSaveName });
                totalSize += packageFile.size;
                if (errorFiles.length) {
                    throw new BadRequestError(ctx, RESPONSE_CODE.PACKAGE_FILE_ILLEGAL, `${errorFiles.join(",")} not zip file`);
                }
            } else {
                throw new BadRequestError(ctx, RESPONSE_CODE.PACKAGE_FILE_ILLEGAL, `upload error`);
            }
            const images = [];
            const errorPictures = [];
            if (pictures && pictures.length) {
                for (let i = 0; i < pictures.length; i++) {
                    const file = pictures[i];
                    const filenameSuffix = this.__baseUtil.getFilenameSuffix(file.name);
                    if (filenameSuffix !== "jpg" && filenameSuffix !== "png") errorPictures.push(file.name);
                    fs.renameSync(file.path, path.join(pictureSavePath, file.name));
                    images.push(file.name);
                }
                if (errorPictures.length) {
                    throw new BadRequestError(ctx, RESPONSE_CODE.PICTURE_FILE_ILLEGAL, `${errorPictures.join(",")} not png or jpg file`);
                }
            }
            const versionDoc = new this.__versionDB.model({
                id: this.__baseUtil.uuidv1(),
                content,
                os,
                use,
                versionType,
                packageType,
                version: versionFormatStr,
                height,
                totalSize,
                files,
                versionNumber,
                gensisBlockSignature,
                uploaderName: name,
                images,
            });
            await versionDoc.save();
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            const msg = `${useDir}-${version}-${os}`;
            this.__logOpHelper.logOp(ctx, `上传安装包操作成功: ${msg}`);
        } catch (e) {
            this.__baseUtil.deleteDir(fileSaveRootPath);
            this.__logOpHelper.logOp(ctx, `上传安装包操作失败: ${(e as any).message}`);
            throw e;
        }
    }

    @SetApiTag("GET_VERSION_LIST")
    async getVersionList(ctx: KoaContext<"GET_VERSION_LIST">) {
        const query = Object.assign({}, ctx.request.query);
        const offset = Number.isInteger(parseInt(query.offset as string)) ? parseInt(query.offset as string) : 0;
        const limit = Number.isInteger(parseInt(query.limit as string)) ? parseInt(query.limit as string) : 10;
        delete (query as any)["offset"];
        delete (query as any)["limit"];
        const infos = await this.__versionDB.getDataByOffsetAndLimit(query, { _id: 0 }, { createdAt: -1 }, offset, limit);
        const count = await this.__versionDB.getCounts(query);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, { count, infos });
    }

    /**
     * 删除版本和安装包
     * @param ctx
     */
    @SetApiTag("DELETE_VERSION")
    async deleteVersion(ctx: KoaContext<"DELETE_VERSION">) {
        try {
            const { id } = ctx.request.body;
            const versionInfo = await this.__versionDB.model.findOneAndDelete({ id });
            if (versionInfo) {
                const { use, os, gensisBlockSignature, version } = versionInfo;
                if (gensisBlockSignature && !this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                    throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
                let chainTag = "";
                if (gensisBlockSignature) chainTag = await this.__gensisBlockInfoDB.getChainTagBySignature(gensisBlockSignature);
                const versionFormatStr = this.__baseUtil.getVersion(version);
                const useDir = Number(use) === VERSION_USE.UPGRADE ? "upgrade" : "bfchain";
                const fileSaveRootPath = path.join(
                    process.cwd(),
                    `/packages/${os}/${useDir}${Number(use) === VERSION_USE.UPGRADE ? "" : "/" + chainTag}/${versionFormatStr}/`
                );
                this.__baseUtil.deleteDir(fileSaveRootPath);
                const msg = `${useDir}-${version}-${os}`;
                this.__logOpHelper.logOp(ctx, `删除安装包操作成功: ${msg}`);
            }
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `删除安装包操作失败: ${(err as any).message}`);
            throw err;
        }
    }

    /**
     * 下载更新包
     */
    @SetApiTag("GET_PACKAGE")
    async getPackage(ctx: KoaContext<"GET_PACKAGE">) {
        const { use, version, filename, os, gensisBlockSignature } = ctx.request.query;

        // 获取对应版本
        const versionInfo = await this.__versionDB.getVersion(version, use, os, gensisBlockSignature);
        if (!versionInfo) throw new BadRequestError(ctx, RESPONSE_CODE.VERSION_NOT_EXIST);
        let chainTag = "";
        if (gensisBlockSignature) chainTag = await this.__gensisBlockInfoDB.getChainTagBySignature(gensisBlockSignature);
        const useDir = Number(use) === VERSION_USE.UPGRADE ? "upgrade" : "bfchain";
        const versionFormatStr = this.__baseUtil.getVersion(version);
        const filePath = path.join(
            process.cwd(),
            `/packages/${os}/${useDir}${Number(use) === VERSION_USE.UPGRADE ? "" : "/" + chainTag}/${versionFormatStr}/package/${path.parse(filename).base}`
        );
        if (!fs.existsSync(filePath)) {
            logger.error(`err requst filePath:${filePath}`);
            throw new CustomError(RESPONSE_CODE.FILE_NOT_EXIST, `err requst filePath:${filePath}`);
        }
        const fullPath = path.resolve(filePath);

        //send file
        ctx.type = "application/x-zip-compressed";
        const startPos = this.__baseUtil.getHttpRangeStart(ctx.headers.range);
        ctx.body = fs.createReadStream(fullPath, { start: startPos });
    }

    /**
     * 获取图片
     */
    @SetApiTag("GET_VERSION_IMAGE")
    async getVersionImage(ctx: KoaContext<"GET_VERSION_IMAGE">) {
        const { use, version, filename, os, gensisBlockSignature } = ctx.request.query;

        // 获取对应版本
        const versionInfo = await this.__versionDB.getVersion(version, use, os, gensisBlockSignature);
        if (!versionInfo) throw new BadRequestError(ctx, RESPONSE_CODE.VERSION_NOT_EXIST);
        const useDir = Number(use) === VERSION_USE.UPGRADE ? "upgrade" : "bfchain";
        let chainTag = "";
        if (gensisBlockSignature) chainTag = await this.__gensisBlockInfoDB.getChainTagBySignature(gensisBlockSignature);
        const versionFormatStr = this.__baseUtil.getVersion(version);
        const filePath = path.join(
            process.cwd(),
            `/packages/${os}/${useDir}${Number(use) === VERSION_USE.UPGRADE ? "" : "/" + chainTag}/${versionFormatStr}/picture/${path.parse(filename).base}`
        );
        if (!fs.existsSync(filePath)) {
            logger.error(`err requst filePath:${filePath}`);
            throw new CustomError(RESPONSE_CODE.FILE_NOT_EXIST, `err requst filePath:${filePath}`);
        }
        const fullPath = path.resolve(filePath);

        //send file
        ctx.type = fullPath.endsWith(".jpg") ? "image/jpeg" : "image/png";
        ctx.body = fs.createReadStream(fullPath);
    }

    /**
     * 获取最新的数据文件
     * @param ctx
     */
    @SetApiTag("GET_LATEST_CHAIN_DATA_INFO")
    async getLatestChainDataInfo(ctx: KoaContext<"GET_LATEST_CHAIN_DATA_INFO">) {
        const { gensisBlockSignature } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        this.__baseUtil.forceMkdir(configHelper.chainDataPath);
        let chainTag = "";
        if (gensisBlockSignature) chainTag = await this.__gensisBlockInfoDB.getChainTagBySignature(gensisBlockSignature);
        const dataZipPath = path.join(configHelper.chainDataPath, `${chainTag}.zip`);
        let resData = null;
        if (fs.existsSync(dataZipPath)) {
            resData = fs.statSync(dataZipPath);
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, resData);
    }

    /**
     * 导入数据文件
     * @param ctx
     */
    @SetApiTag("IMPORT_CHAIN_DATA")
    async importChainData(ctx: KoaContext<"IMPORT_CHAIN_DATA">) {
        const { gensisBlockSignature } = ctx.request.body;
        const cacheName = CacheHelper.NAMES.IMPORT_CHAIN_DATA_STATUS;
        try {
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            let importStatusCache: Map<string, boolean> = new Map();
            if (this.__cacheHelper.getData(cacheName)) importStatusCache = this.__cacheHelper.getData(cacheName);
            if (importStatusCache && importStatusCache.get(gensisBlockSignature)) throw new CustomError(RESPONSE_CODE.ALREADY_IN_IMPORT);
            importStatusCache.set(gensisBlockSignature, true);
            this.__cacheHelper.setCache(cacheName, importStatusCache);
            const dbName = await this.__gensisBlockInfoDB.getChainTagBySignature(gensisBlockSignature);
            const dataZipPath = path.join(configHelper.chainDataPath, `${dbName}.zip`);
            if (!fs.existsSync(dataZipPath)) {
                throw new BadRequestError(ctx, RESPONSE_CODE.FILE_NOT_EXIST);
            }
            const unzipPath = path.join(configHelper.chainDataPath, dbName);
            if (fs.existsSync(unzipPath)) this.__baseUtil.deleteDir(unzipPath);
            //先返回成功吧
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            await this.__baseUtil.unzip(dataZipPath, unzipPath);
            await this.__mongoTools.mongoRestore(dbName, unzipPath);
            logger.info(`import finish,delete file begin`);
            fs.unlink(dataZipPath, (err) => {
                if (err) {
                    return logger.error(`unlink ${dataZipPath} err,`, err);
                }
                this.__baseUtil.deleteDir(unzipPath);
                logger.info(`import finish,delete file finish`);
            });
            const cacheData: Map<string, boolean> = this.__cacheHelper.getData(cacheName);
            cacheData.delete(gensisBlockSignature);
            await this.__chainDataAnalysisResultDB.model.deleteMany({});
            this.__logOpHelper.logOp(ctx, `导入数据文件操作成功: ${dataZipPath}, ${gensisBlockSignature}`);
        } catch (e) {
            const cacheData: Map<string, boolean> = this.__cacheHelper.getData(cacheName);
            cacheData.delete(gensisBlockSignature);
            this.__logOpHelper.logOp(ctx, `导入数据文件操作失败: ${(e as any).message}`);
            throw e;
        }
    }

    /**
     * 获取当前导入数据进行状态
     */
    @SetApiTag("GET_IMPORT_CHAIN_DATA_STATUS")
    async getImportStatus(ctx: KoaContext<"GET_IMPORT_CHAIN_DATA_STATUS">) {
        const { gensisBlockSignature } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const cacheName = CacheHelper.NAMES.IMPORT_CHAIN_DATA_STATUS;
        let status = IMPORT_STATUS.NO_IMPORTED_AND_CAN_NOT;
        if (this.__cacheHelper.getData(cacheName)) {
            const importStatusCache = this.__cacheHelper.getData(cacheName);
            if (importStatusCache && importStatusCache.get(gensisBlockSignature)) {
                status = IMPORT_STATUS.IN_THE_IMPORT;
            } else {
                const dbName = await this.__gensisBlockInfoDB.getChainTagBySignature(gensisBlockSignature);
                const height = await this.__chainDataQueryApi.getChainHeight(false, dbName);
                const dataZipPath = path.join(configHelper.chainDataPath, `${dbName}.zip`);
                const fileExist = fs.existsSync(dataZipPath);
                if (height && fileExist) status = IMPORT_STATUS.IMPORTED_AND_CAN_UPDATE;
                else if (height && !fileExist) status = IMPORT_STATUS.IMPORTED_AND_NO_UPDATE;
                else if (!height && fileExist) status = IMPORT_STATUS.NO_IMPORTED_AND_CAN;
            }
        }
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, status);
    }

    @SetApiTag("ANALYZE_ASSETS")
    async analyzeAssets(ctx: KoaContext<"ANALYZE_ASSETS">) {
        let { gensisBlockSignature, address, startHeight, endHeight, offset, limit, localDB } = ctx.request.query;
        startHeight = endHeight - 19 >= 1 ? endHeight - 19 : 1; //前端默认展示20条,查询范围太大可能导致超时,直接在这里定死
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [localDB, gensisBlockSignature, address, startHeight, endHeight],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_ASSETS,
            offset,
            limit
        );
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result);
    }

    @SetApiTag("ANALYZE_AWARD_DETAIL")
    async analyzeAwardDetail(ctx: KoaContext<"ANALYZE_AWARD_DETAIL">) {
        let { gensisBlockSignature, address, startHeight, endHeight, offset, limit, localDB } = ctx.request.query;
        startHeight = endHeight - 19 >= 1 ? endHeight - 19 : 1; //前端默认展示20条,查询范围太大可能导致超时,直接在这里定死
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [localDB, gensisBlockSignature, address, startHeight, endHeight],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_AWARD_DETAIL,
            offset,
            limit
        );
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result);
    }

    @SetApiTag("ANALYZE_DROP_BLOCK")
    async analyzeDropBlock(ctx: KoaContext<"ANALYZE_DROP_BLOCK">) {
        const { gensisBlockSignature, startHeight, endHeight, offset, limit, localDB } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [localDB, gensisBlockSignature, startHeight, endHeight],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_DROP_BLOCK,
            offset,
            limit
        );
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result);
    }

    @SetApiTag("ANALYZE_QUERY_TRANSACTION")
    async analyzeQueryTransaction(ctx: KoaContext<"ANALYZE_QUERY_TRANSACTION">) {
        const { gensisBlockSignature, startHeight, endHeight, signature, senderId, recipientId, type, offset, limit, localDB } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [localDB, gensisBlockSignature, startHeight, endHeight, signature, senderId, recipientId, type],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_QUERY_TRANSACTION,
            offset,
            limit
        );
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result);
    }

    @SetApiTag("ANALYZE_AWARD")
    async analyzeAward(ctx: KoaContext<"ANALYZE_AWARD">) {
        const { gensisBlockSignature, startRound, endRound, offset, limit, localDB } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const result = await this.__chainDataQueryApi.analyzeChainData(
            [localDB, gensisBlockSignature, startRound, endRound],
            ANALYZE_CHAIN_DATA_FUNCTION_NAME.ANALYZE_AWARD,
            offset,
            limit
        );
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result);
    }

    @SetApiTag("ANALYZE_GET_CHAIN_HEIGHT")
    async getChainHeight(ctx: KoaContext<"ANALYZE_GET_CHAIN_HEIGHT">) {
        const { gensisBlockSignature, localDB } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const result = await this.__chainDataQueryApi.getChainHeight(localDB, gensisBlockSignature);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result);
    }

    @SetApiTag("ANALYZE_SOURCE_TRANSACTION")
    async queryTransactionBySignature(ctx: KoaContext<"ANALYZE_SOURCE_TRANSACTION">) {
        const { gensisBlockSignature, signature, localDB } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const result = await this.__chainDataQueryApi.queryTransactionBySignature(localDB, gensisBlockSignature, signature);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result);
    }

    @SetApiTag("EXPORT_ANALYZE_DATA_RESULT")
    async exportChainDataAnalysisResult(ctx: KoaContext<"EXPORT_ANALYZE_DATA_RESULT">) {
        const { id } = ctx.request.query;
        const chainDataAnalysisResultInfo = await this.__chainDataAnalysisResultDB.findAllByQueryString(id);
        if (!chainDataAnalysisResultInfo || !chainDataAnalysisResultInfo.length) throw new CustomError(RESPONSE_CODE.DATA_NOT_EXIST_OR_LOSE_EFFICACY);
        const gensisBlockSignature = id.split("_")[0];
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, chainDataAnalysisResultInfo);
    }

    /**设置节点名 */
    @SetApiTag("SET_NODE_PROPS")
    async setNodeProps(ctx: KoaContext<"SET_NODE_PROPS">) {
        try {
            const { name, id, host } = ctx.request.body;
            const { role, uid } = ctx.userInfo!;
            const nodeInfo = await this.__nodeDB.getOneData({ _id: id }, {}, { _id: 0, gensisBlockSignature: 1, creator: 1 });
            if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST);
            const { gensisBlockSignature } = nodeInfo;
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            if (nodeInfo.creator !== uid && role !== ROLE.SUPER_ADMIN) throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED);
            const changeData: {
                name?: string;
                hostname?: string;
                port?: number;
            } = {};
            if (name) {
                const nameInfo = await this.__nodeDB.getOneData({ name, gensisBlockSignature }, {}, { _id: 1 });
                //如果不是自己的名字则报错
                if (nameInfo && nameInfo._id.toString() !== id) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NAME_ALREADY_EXIST);
                changeData["name"] = name;
            }
            if (host) {
                const { hostname, port } = baseUtil.parseHost(host || "");
                const hostnameInfo = await this.__nodeDB.getOneData({ hostname, gensisBlockSignature }, {}, { _id: 1 });
                //如果不是自己的hostname则报错
                if (hostnameInfo && hostnameInfo._id.toString() !== id) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_HOSTNAME_ALREADY_EXIST);
                changeData["hostname"] = hostname;
                changeData["port"] = port;
            }
            if (Object.keys(changeData).length > 0) {
                await this.__nodeDB.model.updateOne({ _id: id }, { $set: changeData });
            }
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `设置节点名操作成功: ${host} => ${name}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `设置节点名操作失败: ${(err as any).message}`);
            throw err;
        }
    }

    @SetApiTag("DOWNLOAD_APK")
    async downloadApk(ctx: KoaContext<"DOWNLOAD_APK">) {
        const { filename } = ctx.request.query;
        const filePath = path.join(configHelper.apkPath, path.parse(filename).base);
        if (!fs.existsSync(filePath)) {
            logger.error(`err requst filePath:${filePath}`);
            throw new CustomError(RESPONSE_CODE.FILE_NOT_EXIST, `err requst filePath:${filePath}`);
        }
        //send file
        ctx.type = "application/vnd.android.package-archive";
        ctx.set("Content-Disposition", `attachment;filename=${filename}`);
        ctx.body = fs.createReadStream(filePath);
    }

    @SetApiTag("GET_IDENTITY_ENCRYPTED_SECRET_BATCH")
    async getIdentityEncryptedSecrets(ctx: KoaContext<"GET_IDENTITY_ENCRYPTED_SECRET_BATCH">) {
        const { uid } = ctx.userInfo!;
        const results = await this.__nodeIdentityDB.model.find({ creator: uid }, { _id: 0, address: 1, encryptedSecret: 1, encryptedSecondSecret: 1 }).lean();
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, results);
    }

    @SetApiTag("SET_IDENTITY_ENCRYPTED_SECRET_BATCH")
    async setIdentityEncryptedSecrets(ctx: KoaContext<"SET_IDENTITY_ENCRYPTED_SECRET_BATCH">) {
        const { accounts } = ctx.request.body;
        const { uid } = ctx.userInfo!;
        const func = async (
            address: string,
            secret: {
                encryptedSecret: string;
                encryptedSecondSecret?: string;
            }
        ) => {
            await this.__nodeIdentityDB.model.updateOne(
                { address, creator: uid },
                { $set: { encryptedSecret: secret.encryptedSecret, encryptedSecondSecret: secret.encryptedSecondSecret } }
            );
        };
        const promiseArr = [];
        for (let address in accounts) {
            promiseArr.push(func(address, accounts[address]));
        }
        await Promise.all(promiseArr);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
    }

    /**关联节点和身份 */
    @SetApiTag("ASSOCIATE_IDENTITY_AND_NODE")
    async associateIdentityAndNode(ctx: KoaContext<"ASSOCIATE_IDENTITY_AND_NODE">) {
        try {
            const { datas, gensisBlockSignature } = ctx.request.body;
            const { uid } = ctx.userInfo!;
            let resultStr = "";
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            const func = async (nodeId: string, accounts: { [address: string]: { key: string; secondKey?: string } }) => {
                let _str = "";
                const nodeInfo = await this.__nodeDB.getOneData({ _id: nodeId, gensisBlockSignature }, {}, { _id: 0, password: 1 });
                if (!nodeInfo) throw new BadRequestError(ctx, RESPONSE_CODE.NODE_NOT_EXIST); //这种写法,一个节点错了,其他也会成功.然而前端收到的是错误信息,而不是成功x个,失败y个
                _str += nodeInfo.hostname + "=>";
                const subFunc = async (address: string, secret: { key: string; secondKey?: string }) => {
                    await this.__nodeIdentityDB.model.updateOne(
                        { address: address, gensisBlockSignature, creator: uid },
                        { $set: { key: secret.key, secondKey: secret.secondKey, nodeId, nodePassword: nodeInfo.password } }
                    );
                };
                const subPromiseArr = [];
                for (const address in accounts) {
                    _str += address + ",";
                    subPromiseArr.push(subFunc(address, accounts[address]));
                }
                await Promise.all(subPromiseArr);
                resultStr += _str + "\n";
            };
            const promiseArr = [];
            for (const nodeId in datas) {
                promiseArr.push(func(nodeId, datas[nodeId]));
            }
            await Promise.all(promiseArr);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `关联节点和身份操作成功: \n${resultStr}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `关联节点和身份操作失败: ${(err as any).message}`);
            throw err;
        }
    }

    /**解除关联节点和身份 */
    @SetApiTag("DISSOCIATED_IDENTITY_AND_NODE")
    async dissociatedIdentityAndNode(ctx: KoaContext<"DISSOCIATED_IDENTITY_AND_NODE">) {
        try {
            const { ids, gensisBlockSignature } = ctx.request.body;
            const { uid } = ctx.userInfo!;
            const identities = await this.__nodeIdentityDB.model.find({ _id: { $in: ids } }).lean();
            const updateIds = [];
            let resultStr = "";
            for (const identity of identities) {
                resultStr += `${identity.nodeId}=>${identity.address}\n`;
                if (identity.creator !== uid || identity.gensisBlockSignature !== gensisBlockSignature)
                    throw new BadRequestError(ctx, RESPONSE_CODE.PERMISSION_DENIED, identity._id);
                updateIds.push(identity._id);
            }
            if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature))
                throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
            await this.__nodeIdentityDB.model.updateMany(
                { _id: { $in: updateIds } },
                {
                    $unset: {
                        key: 1,
                        secondKey: 1,
                        nodeId: 1,
                        nodePassword: 1,
                    },
                }
            );
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `解除关联节点和身份操作成功: \n${resultStr}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `解除关联节点和身份操作失败: ${(err as any).message}`);
            throw err;
        }
    }

    /**
     * 设置授权用密钥
     */
    @SetApiTag("SET_AUTHORIZATION_KEY")
    async setAuthorizationKey(ctx: KoaContext<"SET_AUTHORIZATION_KEY">) {
        const { key } = ctx.request.body;
        const doc = new this.__authorizationKeyDB.model({ key });
        await doc.save(); //本表只能保存一条数据,所以后面新增的数据会自动替换之前的数据,达到更新的效果
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
    }

    /**
     * 获取授权用密钥
     */
    @SetApiTag("GET_AUTHORIZATION_KEY")
    async getAuthorizationKey(ctx: KoaContext<"GET_AUTHORIZATION_KEY">) {
        const doc = await this.__authorizationKeyDB.model.findOne({});
        const result = doc ? (await cryptoUtil.createSecretKeypair(doc.key)).publicKey.toString("hex") : undefined;
        // if (!doc) throw new CustomError(RESPONSE_CODE.AUTHORIZATION_KEY_NOT_SET)
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result);
    }

    @SetApiTag("AUTHORIZE")
    async authorize(ctx: KoaContext<"AUTHORIZE">) {
        const { sequenceCode, orderNumber, target } = ctx.request.body;
        const { name } = ctx.userInfo!;
        const updateData = {
            sequenceCode,
            orderNumber,
            target,
            username: name,
            status: AUTHORIZE_STATUS.success,
            message: "success",
        };
        try {
            const data = await this.__authorizingNode.authorize(sequenceCode);
            await this.__authorizeRecordDB.model.updateOne({ sequenceCode }, updateData, { upsert: true });
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, data);
            // ctx.type = 'application/json'
            // ctx.set('Content-Disposition', `attachment;filename=peerLicense.data1`)
            // ctx.body = data
        } catch (e) {
            updateData.status = AUTHORIZE_STATUS.fail;
            updateData.message = format(e);
            await this.__authorizeRecordDB.model.updateOne({ sequenceCode }, updateData, { upsert: true });
            throw e;
        }
    }

    /**
     * 获取授权记录
     */
    @SetApiTag("GET_AUTHORIZE_RECORD")
    async getAuthorizeRecord(ctx: KoaContext<"GET_AUTHORIZE_RECORD">) {
        let { limit, offset } = ctx.request.query;
        limit = Number.isInteger(limit as any) ? limit : 20;
        offset = Number.isInteger(offset as any) ? offset : 0;
        const records = await this.__authorizeRecordDB.model
            .find({}, { _id: 0 })
            .limit(offset as number)
            .skip(offset as number)
            .sort({ updatedAt: -1 })
            .lean();
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, records);
    }

    @SetApiTag("GET_PROBLEMTIC_NODE_INFO")
    async getProblemticNodeInfo(ctx: KoaContext<"GET_PROBLEMTIC_NODE_INFO">) {
        let { gensisBlockSignature } = ctx.request.query;
        if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION);
        const results = await this.__nodeMonitor.getProblemticNodesAndStatusByGensisBlockSignature(gensisBlockSignature);
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, results);
    }

    // @SetApiTag('GET_PROBLEMTIC_NODE_DETAILS')
    // async getProblemticNodeDetails(ctx: KoaContext<'GET_PROBLEMTIC_NODE_DETAILS'>) {
    //     let { gensisBlockSignature, type } = ctx.request.query
    //     if (!this.__operationalHelper.isCanOperateChain(ctx.userInfo!, gensisBlockSignature)) throw new BadRequestError(ctx, RESPONSE_CODE.NO_CHAIN_PERMISSION)
    //     const results = await this.__nodeMonitor.getProblemticNodesByGensisBlockSignature(gensisBlockSignature, type)
    //     ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, results)
    // }

    /**设置提醒配置 */
    @SetApiTag("SET_NOTICE_CONFIG")
    async setNoticeConfig(ctx: KoaContext<"SET_NOTICE_CONFIG">) {
        try {
            const { emailEnable, cpu, memory, disk, behindHeight, noticeCycle } = ctx.request.body;
            let config = configHelper.baseConfig;
            if (!config.notice) config.notice = { larkEnable: true } as any;
            const newNoticeConfig = {
                emailEnable,
                nodeMonitor: {
                    cpu,
                    memory,
                    disk,
                    behindHeight,
                    noticeCycle,
                },
            };
            baseUtil.mergeO2ToO1(config.notice, newNoticeConfig);
            configHelper.setBaseConfig(config, true);
            ctx.body = wrapResult(RESPONSE_CODE.NORMAL);
            this.__logOpHelper.logOp(ctx, `设置提醒配置操作成功: ${format(newNoticeConfig)}`);
        } catch (err) {
            this.__logOpHelper.logOp(ctx, `设置提醒配置操作失败: ${(err as any).message}`);
            throw err;
        }
    }

    @SetApiTag("GET_NOTICE_CONFIG")
    async getNoticeConfig(ctx: KoaContext<"GET_NOTICE_CONFIG">) {
        const noticeConfig = configHelper.baseConfig.notice;
        const result = {
            emailEnable: noticeConfig.emailEnable,
            cpu: noticeConfig.nodeMonitor.cpu,
            memory: noticeConfig.nodeMonitor.memory,
            disk: noticeConfig.nodeMonitor.disk,
            behindHeight: noticeConfig.nodeMonitor.behindHeight,
            noticeCycle: noticeConfig.nodeMonitor.noticeCycle,
        };
        ctx.body = wrapResult(RESPONSE_CODE.NORMAL, undefined, result);
    }
}
