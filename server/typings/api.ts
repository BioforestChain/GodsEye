export interface Apis {
    /**登录 */
    LOGIN: {
        request: {
            body: {
                email: string;
                password: string;
                version: string;
            };
            query: {};
        };
    };
    /**注销 */
    LOGOUT: {
        request: {
            body: {};
            query: {};
        };
    };
    /**关机 */
    SHUTDOWN: {
        request: {
            body: {
                password: string;
            };
            query: {};
        };
    };
    /**添加用户 */
    ADD_USER: {
        request: {
            body: {
                email: string;
                name: string;
                role: import("../common").ROLE;
            };
            query: {};
        };
    };
    /**添加链 */
    ADD_CHAIN: {
        request: {
            body: {};
            query: {};
            files: {
                genesisBlock: any; //找不到它的file类型
                license: any; //找不到它的file类型
            };
        };
    };
    /**查看链列表 */
    GET_CHAIN_LIST: {
        request: {
            body: {};
            query: {
                offset?: number;
                limit?: number;
            };
        };
    };
    /**查看链 */
    GET_CHAIN: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
            };
        };
    };
    /**删除链 */
    DELETE_CHAIN: {
        request: {
            body: {
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**获取链自定义配置 */
    GET_CHAIN_CUSTOM_CONFIG: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
                name: string;
            };
        };
    };
    /**设置链自定义配置 */
    SET_CHAIN_CUSTOM_CONFIG: {
        request: {
            body: {
                gensisBlockSignature: string;
                name: string;
                config: object;
            };
            query: {};
        };
    };
    /**获取验证码 */
    GET_VERIFICATION_CODE: {
        request: {
            body: {};
            query: {
                email: string;
            };
        };
    };
    /**验证验证码 */
    VERIFY_VERIFICATION_CODE: {
        request: {
            body: {
                email: string;
                code: string;
            };
            query: {};
        };
    };
    /**重置用户密码 */
    RESET_USER_PASSWORD: {
        request: {
            body: {
                email: string;
                newPassword: string;
            };
            query: {};
        };
    };
    /**删除用户 */
    DELETE_USER: {
        request: {
            body: {
                email: string;
            };
            query: {};
        };
    };
    /**批量删除用户 */
    DELETE_USER_BATCH: {
        request: {
            body: {
                emails: string[];
            };
            query: {};
        };
    };
    /**获取用户列表 */
    GET_USER_LIST: {
        request: {
            body: {};
            query: {};
        };
    };
    /**修改用户密码 */
    CHANGE_USER_PASSWORD: {
        request: {
            body: {
                oldPassword: string;
                newPassword: string;
                accounts?: {
                    [address: string]: {
                        encryptedSecret: string;
                        encryptedSecondSecret?: string;
                    };
                };
            };
            query: {};
        };
    };
    /**获取服务器基础信息 */
    GET_SERVER_BASE_INFO: {
        request: {
            body: {};
            query: {};
        };
    };
    /**获取用户详情 */
    GET_USER: {
        request: {
            body: {};
            query: {
                email: string;
            };
        };
    };
    /**当前账户的接口权限 */
    GET_USER_PERMISSION: {
        request: {
            body: {};
            query: {};
        };
    }
    /**新增节点 */
    ADD_NODE: {
        request: {
            body: {
                name?: string;
                host: string;
                password: string;
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**批量新增节点 */
    ADD_NODE_BATCH: {
        request: {
            body: {
                gensisBlockSignature: string;
                nodes: {
                    name?: string;
                    host: string;
                    password: string;
                }[];
            };
            query: {};
        };
    };
    /**獲取節點列表 */
    GET_NODE_LIST: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
            };
        };
    };
    /**批量刪除节点 */
    DEL_NODE_BATCH: {
        request: {
            body: {
                nodeIds: string[];
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**获取身份列表 */
    GET_IDENTITY_LIST: {
        request: {
            body: {
                gensisBlockSignature: string;
                nodeIds?: string[];
            };
            query: {};
        };
    };
    /**批量添加身份 */
    ADD_IDENTITY_BATCH: {
        request: {
            body: {
                gensisBlockSignature: string;
                identityDatas: {
                    [address: string]: {
                        encryptedSecret: string;
                        encryptedSecondSecret?: string;
                    };
                };
            };
            query: {};
        };
    };
    /**批量绑定身份 */
    BIND_IDENTITY_BATCH: {
        request: {
            body: {
                nodeIds: string[];
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**获取身份密钥 */
    GET_IDENTITY_KEY_BATCH: {
        request: {
            body: {
                nodeIds: string[];
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**設置身份密钥 */
    SET_IDENTITY_KEY_BATCH: {
        request: {
            body: {
                nodeId: string;
                gensisBlockSignature: string;
                accounts: {
                    [address: string]: {
                        key: string;
                        secondKey?: string;
                    };
                };
                newPassword: string;
            };
            query: {};
        };
    };
    /**批量删除身份 */
    DELETE_IDENTITY_BATCH: {
        request: {
            body: {
                ids: string[];
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**关闭节点 */
    CLOSE_NODE_BATCH: {
        request: {
            body: {
                data: { [hostname: string]: string };
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**重启节点 */
    RESTART_NODE_BATCH: {
        request: {
            body: {
                data: { [hostname: string]: string };
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**升级更新服务 */
    UPDATE_UPGRADE: {
        request: {
            body: {
                data: { [hostname: string]: string };
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**获取更新服务的版本号 */
    GET_UPGRADE_VERSION: {
        request: {
            body: {
                data: { [hostname: string]: string };
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**代理节点 */
    PROXY_NODE: {
        request: {
            body: {
                hostname: string;
                port: number;
                data: any;
                apiPath: import("../common").CHAIN_API_PATH;
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**批量修改节点密码 */
    CHANGE_NODE_PASSWORD_BATCH: {
        request: {
            body: {
                data: {
                    [hostname: string]: {
                        oldPassword: string;
                        newPassword: string;
                        newEncryptedPassword: string;
                        accounts: {
                            [address: string]: {
                                key: string;
                                secondKey?: string;
                            };
                        };
                    };
                };
                gensisBlockSignature: string;
                onlyLocal: boolean;
            };
            query: {};
        };
    };
    /**绑定链 */
    BIND_CHAIN: {
        request: {
            body: {
                bindData: { [email: string]: string[] };
            };
            query: {};
        };
    };
    /**上传安装包 */
    UPLOAD_PACKAGE: {
        request: {
            body: {
                version: string;
                packageType: import("../common").PACKAGE_TYPE;
                os: import("../common").PACKAGE_OS;
                use: import("../common").VERSION_USE;
                versionType: import("../common").VERSION_TYPE;
                content: string;
                height: number;
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**删除版本 */
    DELETE_VERSION: {
        request: {
            body: {
                id: string;
            };
            query: {};
        };
    };
    /**获取版本列表 */
    GET_VERSION_LIST: {
        request: {
            body: {};
            query: {
                offset: string | number;
                limit: string | number;
                [key: string]: any;
            };
        };
    };
    /**获取版本信息 */
    GET_VERSION: {
        request: {
            body: {};
            query: {
                os: import("../common").PACKAGE_OS;
                use: import("../common").VERSION_USE;
                version: string;
                gensisBlockSignature: string;
            };
        };
    };
    /**获取最新版本 */
    GET_LATEST_VERSION: {
        request: {
            body: {};
            query: {
                os: import("../common").PACKAGE_OS;
                use: import("../common").VERSION_USE;
                gensisBlockSignature: string;
            };
        };
    };
    /**下载安装包 */
    GET_PACKAGE: {
        request: {
            body: {};
            query: {
                os: import("../common").PACKAGE_OS;
                use: import("../common").VERSION_USE;
                version: string;
                gensisBlockSignature: string;
                filename: string;
            };
        };
    };
    /**获取版本图片 */
    GET_VERSION_IMAGE: {
        request: {
            body: {};
            query: {
                os: import("../common").PACKAGE_OS;
                use: import("../common").VERSION_USE;
                version: string;
                gensisBlockSignature: string;
                filename: string;
            };
        };
    };
    /**获取最新分析数据 */
    GET_LATEST_CHAIN_DATA_INFO: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
            };
        };
    };
    /**导入分析数据 */
    IMPORT_CHAIN_DATA: {
        request: {
            body: {
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**数据分析:最终权益 */
    ANALYZE_ASSETS: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
                address: string;
                startHeight: number;
                endHeight: number;
                offset: number;
                limit: number;
                localDB: boolean;
            };
        };
    };
    /**数据分析:奖励明细 */
    ANALYZE_AWARD_DETAIL: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
                address: string;
                startHeight: number;
                endHeight: number;
                offset: number;
                limit: number;
                localDB: boolean;
            };
        };
    };
    /**数据分析:掉块信息 */
    ANALYZE_DROP_BLOCK: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
                startHeight: number;
                endHeight: number;
                offset: number;
                limit: number;
                localDB: boolean;
            };
        };
    };
    /**数据分析:查询事件 */
    ANALYZE_QUERY_TRANSACTION: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
                startHeight?: number;
                endHeight?: number;
                signature?: string;
                senderId?: string;
                recipientId?: string;
                type?: string;
                offset: number;
                limit: number;
                localDB: boolean;
            };
        };
    };
    /**数据分析:奖励情况 */
    ANALYZE_AWARD: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
                startRound: number;
                endRound: number;
                offset: number;
                limit: number;
                localDB: boolean;
            };
        };
    };
    /**数据分析:获取高度 */
    ANALYZE_GET_CHAIN_HEIGHT: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
                localDB: boolean;
            };
        };
    };
    /**数据分析:完整事件 */
    ANALYZE_SOURCE_TRANSACTION: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
                signature: string;
                localDB: boolean;
            };
        };
    };
    /**获取当前数据导入状态 */
    GET_IMPORT_CHAIN_DATA_STATUS: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
            };
        };
    };
    /**导出数据分析结果 */
    EXPORT_ANALYZE_DATA_RESULT: {
        request: {
            body: {};
            query: {
                id: string;
            };
        };
    };
    /**设置邮件发送配置 */
    SET_MAIL_SEND_CONFIG: {
        request: {
            body: {
                hostname: string;
                port: number;
                username: string;
                password: string;
                secure: boolean;
            };
            query: {};
        };
    };
    /**获取邮件发送配置 */
    GET_MAIL_SEND_CONFIG: {
        request: {
            body: {};
            query: {};
        };
    };
    /**设置节点名 */
    SET_NODE_PROPS: {
        request: {
            body: {
                name?: string;
                id: string;
                host?: string;
            };
            query: {};
        };
    };
    /**下载前端apk */
    DOWNLOAD_APK: {
        request: {
            body: {};
            query: {
                filename: string;
            };
        };
    };
    /**批量配置节点 */
    SET_NODE_CONFIG_BATCH: {
        request: {
            body: {
                hostnames: string[];
                gensisBlockSignature: string;
                config: object;
            };
            query: {};
        };
    };
    /**获取登录密码加密后的密钥 */
    GET_IDENTITY_ENCRYPTED_SECRET_BATCH: {
        request: {
            body: {};
            query: {};
        };
    };
    /**设置登录密码加密后的密钥 */
    SET_IDENTITY_ENCRYPTED_SECRET_BATCH: {
        request: {
            body: {
                accounts: {
                    [address: string]: {
                        encryptedSecret: string;
                        encryptedSecondSecret?: string;
                    };
                };
            };
            query: {};
        };
    };
    /**关联节点和身份 */
    ASSOCIATE_IDENTITY_AND_NODE: {
        request: {
            body: {
                datas: {
                    [nodeId: string]: {
                        [address: string]: {
                            key: string;
                            secondKey?: string;
                        };
                    };
                };
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**解除关联 */
    DISSOCIATED_IDENTITY_AND_NODE: {
        request: {
            body: {
                ids: string[];
                gensisBlockSignature: string;
            };
            query: {};
        };
    };
    /**设置授权用密钥 */
    SET_AUTHORIZATION_KEY: {
        request: {
            body: {
                key: string;
            };
            query: {};
        };
    };
    /**获取授权用密钥 */
    GET_AUTHORIZATION_KEY: {
        request: {
            body: {};
            query: {};
        };
    };
    /**给序列码授权 */
    AUTHORIZE: {
        request: {
            body: {
                sequenceCode: string; //序列号
                orderNumber: string; //订单号
                target: string;
            };
            query: {};
        };
    };
    /**获取授权记录 */
    GET_AUTHORIZE_RECORD: {
        request: {
            body: {};
            query: {
                limit?: number;
                offset?: number;
            };
        };
    };
    /**添加计划任务 */
    ADD_SCHEDULED_TASK: {
        request: {
            body: {
                name: string;
                data: object;
                time: number;
                height: number;
                nodeIds: string[];
                gensisBlockSignature: string;
                type: number;
            };
            query: {};
        };
    };
    EDIT_SCHEDULED_TASK: {
        request: {
            body: {
                name: string;
                data: object;
                time: number;
                height: number;
                nodeIds: string[];
                gensisBlockSignature: string;
                groupId: string;
            };
            query: {};
        };
    };
    STOP_SCHEDULED_TASK: {
        request: {
            body: {
                gensisBlockSignature: string;
                groupId: string;
            };
            query: {};
        };
    };
    GET_SCHEDULED_TASK_LIST: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
                limit?: number;
                offset?: number;
            };
        };
    };
    GET_SCHEDULED_TASK_RECORD: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
                groupId: string;
                limit?: number;
                offset?: number;
            };
        };
    };
    GET_TOTAL_PROFITS: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
            };
        };
    };
    GET_PROBLEMTIC_NODE_INFO: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
            };
        };
    };
    GET_PROBLEMTIC_NODE_DETAILS: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
                type: import("../common").PROMBLE_TYPE;
            };
        };
    };
    GET_SCHEDULED_TASK_TEMPLE: {
        request: {
            body: {};
            query: {
                gensisBlockSignature: string;
                groupId: string;
            };
        };
    };
    SET_NOTICE_CONFIG: {
        request: {
            body: {
                emailEnable: boolean;
                cpu: number;
                memory: number;
                disk: number;
                behindHeight: number;
                noticeCycle: number;
            };
            query: {};
        };
    };
    GET_NOTICE_CONFIG: {
        request: {
            body: {};
            query: {};
        };
    };
    GET_NODE_INFO: {
        request: {
            body: {};
            query: {
                name?: string;
                hostname?: string;
                gensisBlockSignature: string;
            };
        };
    };
    GET_PROFITS_LIST: {
        request: {
            body: {};
            query: {
                keyword: string;
                timestamp: string;
                gensisBlockSignature: string;
            };
        };
    };
    GET_NODE_PROFITS_LIST: {
        request: {
            body: {};
            query: {
                keyword: string;
                timestamp: string;
                gensisBlockSignature: string;
                limit?: number;
                offset?: number;
            };
        };
    };
    /**获取接口列表 */
    LIST_INTERFACE: {
        request: {
            body: {};
            query: {};
        };
    };
    /**设置某接口某种权限 */
    SET_INTERFACE_AUTH: {
        request: {
            body: {
                auths: {
                    interfaceName: string;
                    auth: number;
                }[];
            };
            query: {};
        };
    };
    /**空 */
    null: { request: { query: any } };
}

export interface IError {
    [key: string]: any |unknown,
    message:string
}