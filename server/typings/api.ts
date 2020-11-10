// type ApiType = {
//     [apiTag in BFChainGodEyes.API_TAGS]: object
// }

export interface Apis {
    /**登录 */
    LOGIN: {
        request: {
            body: {
                email: string
                password: string
            }
            query: {}
        }
    }
    /**注销 */
    LOGOUT: {
        request: {
            body: {}
            query: {}
        }
    }
    /**关机 */
    SHUTDOWN: {
        request: {
            body: {
                password: string
            }
            query: {}
        }
    }
    /**添加用户 */
    ADD_USER: {
        request: {
            body: {}
            query: {}
        }
    }
    /**添加链 */
    ADD_CHAIN: {
        request: {
            body: {}
            query: {}
        }
    }
    /**查看链列表 */
    GET_CHAIN_LIST: {
        request: {
            body: {}
            query: {}
        }
    }
    /**查看链 */
    GET_CHAIN: {
        request: {
            body: {}
            query: {}
        }
    }
    /**删除链 */
    DELETE_CHAIN: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取链自定义配置 */
    GET_CHAIN_CUSTOM_CONFIG: {
        request: {
            body: {}
            query: {}
        }
    }
    /**设置链自定义配置 */
    SET_CHAIN_CUSTOM_CONFIG: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取验证码 */
    GET_VERIFICATION_CODE: {
        request: {
            query: {
                email: string
            }
        }
    }
    /**验证验证码 */
    VERIFY_VERIFICATION_CODE: {
        request: {
            body: {
                email: string
                code: string
            }
            query: {}
        }
    }
    /**重置用户密码 */
    RESET_USER_PASSWORD: {
        request: {
            body: { email: string; newPassword: string }
            query: {}
        }
    }
    /**删除用户 */
    DELETE_USER: {
        request: {
            body: {}
            query: {}
        }
    }
    /**批量删除用户 */
    DELETE_USER_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取用户列表 */
    GET_USER_LIST: {
        request: {
            body: {}
            query: {}
        }
    }
    /**修改用户密码 */
    CHANGE_USER_PASSWORD: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取服务器基础信息 */
    GET_SERVER_BASE_INFO: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取用户详情 */
    GET_USER: {
        request: {
            body: {}
            query: {}
        }
    }
    /**新增节点 */
    ADD_NODE: {
        request: {
            body: {}
            query: {}
        }
    }
    /**批量新增节点 */
    ADD_NODE_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**獲取節點列表 */
    GET_NODE_LIST: {
        request: {
            body: {}
            query: {}
        }
    }
    /**批量刪除节点 */
    DEL_NODE_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**添加身份 */
    // ADD_IDENTITY:}
    /**获取身份列表 */
    GET_IDENTITY_LIST: {
        request: {
            body: {}
            query: {}
        }
    }
    /**批量添加身份 */
    ADD_IDENTITY_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**批量绑定身份 */
    BIND_IDENTITY_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取身份密钥 */
    GET_IDENTITY_KEY_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**設置身份密钥 */
    SET_IDENTITY_KEY_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**批量删除身份 */
    DELETE_IDENTITY_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**关闭节点 */
    CLOSE_NODE_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**代理节点 */
    PROXY_NODE: {
        request: {
            body: {}
            query: {}
        }
    }
    /**批量修改节点密码 */
    CHANGE_NODE_PASSWORD_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**绑定链 */
    BIND_CHAIN: {
        request: {
            body: {}
            query: {}
        }
    }
    // /**解绑链 */
    // UNBIND_CHAIN:}
    /**上传安装包 */
    UPLOAD_PACKAGE: {
        request: {
            body: {}
            query: {}
        }
    }
    /**删除版本 */
    DELETE_VERSION: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取版本列表 */
    GET_VERSION_LIST: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取版本信息 */
    GET_VERSION: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取最新版本 */
    GET_LATEST_VERSION: {
        request: {
            body: {}
            query: {}
        }
    }
    /**下载安装包 */
    GET_PACKAGE: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取版本图片 */
    GET_VERSION_IMAGE: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取最新分析数据 */
    GET_LATEST_CHAIN_DATA_INFO: {
        request: {
            body: {}
            query: {}
        }
    }
    /**导入分析数据 */
    IMPORT_CHAIN_DATA: {
        request: {
            body: {}
            query: {}
        }
    }
    /**数据分析:最终权益 */
    ANALYZE_ASSETS: {
        request: {
            body: {}
            query: {}
        }
    }
    /**数据分析:奖励明细 */
    ANALYZE_AWARD_DETAIL: {
        request: {
            body: {}
            query: {}
        }
    }
    /**数据分析:掉块信息 */
    ANALYZE_DROP_BLOCK: {
        request: {
            body: {}
            query: {}
        }
    }
    /**数据分析:查询事件 */
    ANALYZE_QUERY_TRANSACTION: {
        request: {
            body: {}
            query: {}
        }
    }
    /**数据分析:奖励情况 */
    ANALYZE_AWARD: {
        request: {
            body: {}
            query: {}
        }
    }
    /**数据分析:获取高度 */
    ANALYZE_GET_CHAIN_HEIGHT: {
        request: {
            body: {}
            query: {}
        }
    }
    /**数据分析:完整事件 */
    ANALYZE_SOURCE_TRANSACTION: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取当前数据导入状态 */
    GET_IMPORT_CHAIN_DATA_STATUS: {
        request: {
            body: {}
            query: {}
        }
    }
    /**导出数据分析结果 */
    EXPORT_ANALYZE_DATA_RESULT: {
        request: {
            body: {}
            query: {}
        }
    }
    /**设置邮件发送配置 */
    SET_MAIL_SEND_CONFIG: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取邮件发送配置 */
    GET_MAIL_SEND_CONFIG: {
        request: {
            body: {}
            query: {}
        }
    }
    /**设置节点名 */
    SET_NODE_NAME: {
        request: {
            body: {}
            query: {}
        }
    }
    /**下载前端apk */
    DOWNLOAD_APK: {
        request: {
            query: { filename: string }
        }
    }
    /**批量配置节点 */
    SET_NODE_CONFIG_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**获取登录密码加密后的密钥 */
    GET_IDENTITY_ENCRYPTED_SECRET_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**设置登录密码加密后的密钥 */
    SET_IDENTITY_ENCRYPTED_SECRET_BATCH: {
        request: {
            body: {}
            query: {}
        }
    }
    /**关联节点和身份 */
    ASSOCIATE_IDENTITY_AND_NODE: {
        request: {
            body: {}
            query: {}
        }
    }
    null: {}
}
