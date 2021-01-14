
  - **1.登录**
  - _method:_ POST
  - _path:_ /login
  - _args:_
  
                email: string
                password: string
            
  
---
  - **2.注销**
  - _method:_ GET
  - _path:_ /logout
  - _args:_
  
  
---
  - **3.关机**
  - _method:_ POST
  - _path:_ /shutdown
  - _args:_
  
                password: string
            
  
---
  - **4.添加用户**
  - _method:_ POST
  - _path:_ /user
  - _args:_
  
                email: string
                name: string
                role: import('../common').ROLE
            
  
---
  - **5.添加链**
  - _method:_ POST
  - _path:_ /chain
  - _args:_
  
                genesisBlock: any //找不到它的file类型
                license: any //找不到它的file类型
            
  
---
  - **6.查看链列表**
  - _method:_ GET
  - _path:_ /chain/list
  - _args:_
  
                offset?: number
                limit?: number
            
  
---
  - **7.查看链**
  - _method:_ GET
  - _path:_ /chain
  - _args:_
  
                gensisBlockSignature: string
            
  
---
  - **8.删除链**
  - _method:_ DELETE
  - _path:_ /chain
  - _args:_
  
                gensisBlockSignature: string
            
  
---
  - **9.获取链自定义配置**
  - _method:_ GET
  - _path:_ /chain/customConfig
  - _args:_
  
                gensisBlockSignature: string
                name: string
            
  
---
  - **10.设置链自定义配置**
  - _method:_ PUT
  - _path:_ /chain/customConfig
  - _args:_
  
                gensisBlockSignature: string
                name: string
                config: object
            
  
---
  - **11.获取验证码**
  - _method:_ GET
  - _path:_ /verificationCode
  - _args:_
  
                email: string
            
  
---
  - **12.验证验证码**
  - _method:_ PUT
  - _path:_ /verify/verificationCode
  - _args:_
  
                email: string
                code: string
            
  
---
  - **13.重置用户密码**
  - _method:_ PUT
  - _path:_ /user/resetPassword
  - _args:_
  
                email: string
                newPassword: string
            
  
---
  - **14.删除用户**
  - _method:_ DELETE
  - _path:_ /user
  - _args:_
  
                email: string
            
  
---
  - **15.批量删除用户**
  - _method:_ DELETE
  - _path:_ /user/batch
  - _args:_
  
                emails: string[]
            
  
---
  - **16.获取用户列表**
  - _method:_ GET
  - _path:_ /user/list
  - _args:_
  
  
---
  - **17.修改用户密码**
  - _method:_ PUT
  - _path:_ /user/changePassword
  - _args:_
  
                oldPassword: string
                newPassword: string
                accounts?: {
                    [address: string]: {
                        encryptedSecret: string
                        encryptedSecondSecret?: string
                    }
                }
            
  
---
  - **18.获取服务器基础信息**
  - _method:_ GET
  - _path:_ /serverInfo
  - _args:_
  
  
---
  - **19.获取用户详情**
  - _method:_ GET
  - _path:_ /user
  - _args:_
  
                email: string
            
  
---
  - **20.新增节点**
  - _method:_ POST
  - _path:_ /node
  - _args:_
  
                name?: string
                host: string
                password: string
                gensisBlockSignature: string
            
  
---
  - **21.批量新增节点**
  - _method:_ POST
  - _path:_ /node/batch
  - _args:_
  
                gensisBlockSignature: string
                nodes: {
                    name?: string
                    host: string
                    password: string
                }[]
            
  
---
  - **22.獲取節點列表**
  - _method:_ GET
  - _path:_ /node/list
  - _args:_
  
                gensisBlockSignature: string
            
  
---
  - **23.批量刪除节点**
  - _method:_ DELETE
  - _path:_ /node/batch
  - _args:_
  
                nodeIds: string[]
                gensisBlockSignature: string
            
  
---
  - **24.获取身份列表**
  - _method:_ POST
  - _path:_ /node/identity/getList
  - _args:_
  
                gensisBlockSignature: string
                nodeIds?: string[]
            
  
---
  - **25.批量添加身份**
  - _method:_ POST
  - _path:_ /node/identity/batch
  - _args:_
  
                gensisBlockSignature: string
                identityDatas: {
                    [address: string]: {
                        encryptedSecret: string
                        encryptedSecondSecret?: string
                    }
                }
            
  
---
  - **26.批量绑定身份**
  - _method:_ PUT
  - _path:_ /node/identity/binding/batch
  - _args:_
  
                nodeIds: string[]
                gensisBlockSignature: string
            
  
---
  - **27.获取身份密钥**
  - _method:_ POST
  - _path:_ /node/identity/getSecret/batch
  - _args:_
  
                nodeIds: string[]
                gensisBlockSignature: string
            
  
---
  - **28.設置身份密钥**
  - _method:_ PUT
  - _path:_ /node/identity/setSecret/batch
  - _args:_
  
                nodeId: string
                gensisBlockSignature: string
                accounts: {
                    [address: string]: {
                        key: string
                        secondKey?: string
                    }
                }
                newPassword: string
            
  
---
  - **29.批量删除身份**
  - _method:_ DELETE
  - _path:_ /node/identity/batch
  - _args:_
  
                ids: string[]
                gensisBlockSignature: string
            
  
---
  - **30.关闭节点**
  - _method:_ PUT
  - _path:_ /node/close/batch
  - _args:_
  
                data: { [hostname: string]: string }
                gensisBlockSignature: string
            
  
---
  - **31.代理节点**
  - _method:_ POST
  - _path:_ /node/proxy
  - _args:_
  
                hostname: string
                port: number
                data: any
                apiPath: import('../common').CHAIN_API_PATH
                gensisBlockSignature: string
            
  
---
  - **32.批量修改节点密码**
  - _method:_ PUT
  - _path:_ /node/changePassword/batch
  - _args:_
  
                data: {
                    [hostname: string]: {
                        oldPassword: string
                        newPassword: string
                        newEncryptedPassword: string
                        accounts: {
                            [address: string]: {
                                key: string
                                secondKey?: string
                            }
                        }
                    }
                }
                gensisBlockSignature: string
                onlyLocal: boolean
            
  
---
  - **33.绑定链**
  - _method:_ PUT
  - _path:_ /user/bindChain/batch
  - _args:_
  
                bindData: { [email: string]: string[] }
            
  
---
  - **34.上传安装包**
  - _method:_ POST
  - _path:_ /package
  - _args:_
  
                version: string
                packageType: import('../common').PACKAGE_TYPE
                os: import('../common').PACKAGE_OS
                use: import('../common').VERSION_USE
                versionType: import('../common').VERSION_TYPE
                content: string
                height: number
                gensisBlockSignature: string
            
  
---
  - **35.删除版本**
  - _method:_ DELETE
  - _path:_ /version
  - _args:_
  
                id: string
            
  
---
  - **36.获取版本列表**
  - _method:_ GET
  - _path:_ /version/list
  - _args:_
  
                offset: string | number
                limit: string | number
                [key: string]: any
            
  
---
  - **37.获取版本信息**
  - _method:_ GET
  - _path:_ /version
  - _args:_
  
                os: import('../common').PACKAGE_OS
                use: import('../common').VERSION_USE
                version: string
                gensisBlockSignature: string
            
  
---
  - **38.获取最新版本**
  - _method:_ GET
  - _path:_ /version/latest
  - _args:_
  
                os: import('../common').PACKAGE_OS
                use: import('../common').VERSION_USE
                gensisBlockSignature: string
            
  
---
  - **39.下载安装包**
  - _method:_ GET
  - _path:_ /package
  - _args:_
  
                os: import('../common').PACKAGE_OS
                use: import('../common').VERSION_USE
                version: string
                gensisBlockSignature: string
                filename: string
            
  
---
  - **40.获取版本图片**
  - _method:_ GET
  - _path:_ /version/image
  - _args:_
  
                os: import('../common').PACKAGE_OS
                use: import('../common').VERSION_USE
                version: string
                gensisBlockSignature: string
                filename: string
            
  
---
  - **41.获取最新分析数据**
  - _method:_ GET
  - _path:_ /chain/data
  - _args:_
  
                gensisBlockSignature: string
            
  
---
  - **42.导入分析数据**
  - _method:_ PUT
  - _path:_ /chain/data
  - _args:_
  
                gensisBlockSignature: string
            
  
---
  - **43.数据分析:最终权益**
  - _method:_ GET
  - _path:_ /chain/data/analyze/assets
  - _args:_
  
                gensisBlockSignature: string
                address: string
                startHeight: number
                endHeight: number
                offset: number
                limit: number
                localDB: boolean
            
  
---
  - **44.数据分析:奖励明细**
  - _method:_ GET
  - _path:_ /chain/data/analyze/awardDetail
  - _args:_
  
                gensisBlockSignature: string
                address: string
                startHeight: number
                endHeight: number
                offset: number
                limit: number
                localDB: boolean
            
  
---
  - **45.数据分析:掉块信息**
  - _method:_ GET
  - _path:_ /chain/data/analyze/dropBlock
  - _args:_
  
                gensisBlockSignature: string
                startHeight: number
                endHeight: number
                offset: number
                limit: number
                localDB: boolean
            
  
---
  - **46.数据分析:查询事件**
  - _method:_ GET
  - _path:_ /chain/data/analyze/queryTransaction
  - _args:_
  
                gensisBlockSignature: string
                startHeight?: number
                endHeight?: number
                signature?: string
                senderId?: string
                recipientId?: string
                type?: string
                offset: number
                limit: number
                localDB: boolean
            
  
---
  - **47.数据分析:奖励情况**
  - _method:_ GET
  - _path:_ /chain/data/analyze/award
  - _args:_
  
                gensisBlockSignature: string
                startRound: number
                endRound: number
                offset: number
                limit: number
                localDB: boolean
            
  
---
  - **48.数据分析:获取高度**
  - _method:_ GET
  - _path:_ /chain/data/analyze/chainHeight
  - _args:_
  
                gensisBlockSignature: string
                localDB: boolean
            
  
---
  - **49.数据分析:完整事件**
  - _method:_ GET
  - _path:_ /chain/data/analyze/sourceTransaction
  - _args:_
  
                gensisBlockSignature: string
                signature: string
                localDB: boolean
            
  
---
  - **50.获取当前数据导入状态**
  - _method:_ GET
  - _path:_ /chain/data/status
  - _args:_
  
                gensisBlockSignature: string
            
  
---
  - **51.导出数据分析结果**
  - _method:_ GET
  - _path:_ /chain/data/analyze/export
  - _args:_
  
                id: string
            
  
---
  - **52.设置邮件发送配置**
  - _method:_ PUT
  - _path:_ /mail/config
  - _args:_
  
                hostname: string
                port: number
                username: string
                password: string
                secure: boolean
            
  
---
  - **53.获取邮件发送配置**
  - _method:_ GET
  - _path:_ /mail/config
  - _args:_
  
  
---
  - **54.设置节点名**
  - _method:_ PUT
  - _path:_ /node/props
  - _args:_
  
                name?: string
                id: string
                host?: string
            
  
---
  - **55.下载前端apk**
  - _method:_ GET
  - _path:_ /apk/download
  - _args:_
  
                filename: string
            
  
---
  - **56.批量配置节点**
  - _method:_ PUT
  - _path:_ /node/config
  - _args:_
  
                hostnames: string[]
                gensisBlockSignature: string
                config: object
            
  
---
  - **57.获取登录密码加密后的密钥**
  - _method:_ GET
  - _path:_ /node/identity/getEncryptedSecrets/batch
  - _args:_
  
  
---
  - **58.设置登录密码加密后的密钥**
  - _method:_ PUT
  - _path:_ /node/identity/setEncryptedSecrets/batch
  - _args:_
  
                accounts: {
                    [address: string]: {
                        encryptedSecret: string
                        encryptedSecondSecret?: string
                    }
                }
            
  
---
  - **59.关联节点和身份**
  - _method:_ PUT
  - _path:_ /node/identity/associate
  - _args:_
  
                datas: {
                    [nodeId: string]: {
                        [address: string]: {
                            key: string
                            secondKey?: string
                        }
                    }
                }
                gensisBlockSignature: string
            
  
---
  - **60.解除关联**
  - _method:_ PUT
  - _path:_ /node/identity/dissociated
  - _args:_
  
                ids: string[]
                gensisBlockSignature: string
            
  
---
  - **61.设置授权用密钥**
  - _method:_ PUT
  - _path:_ /authorize/key
  - _args:_
  
                key: string
            
  
---
  - **62.获取授权用密钥是否设置**
  - _method:_ GET
  - _path:_ /authorize/key
  - _args:_
  
  
---
  - **63.给序列码授权**
  - _method:_ POST
  - _path:_ /authorize
  - _args:_
  
                sequenceCode: string //序列号
                orderNumber: string //订单号
                target: string
            
  
---
  - **64.获取授权记录**
  - _method:_ GET
  - _path:_ /authorize/record
  - _args:_
  
                limit?: number
                offset?: number
            
  
---
  - **65.添加计划任务**
  - _method:_ POST
  - _path:_ /task
  - _args:_
  
                name: string
                data: object
                time: number
                height: number
                nodeIds: string[]
                gensisBlockSignature: string
                type: number
            
  
---
  - **66.编辑计划任务**
  - _method:_ PUT
  - _path:_ /task
  - _args:_
  
                name: string
                data: object
                time: number
                height: number
                nodeIds: string[]
                gensisBlockSignature: string
                groupId: string
            
  
---
  - **67.终止或删除计划任务**
  - _method:_ DELETE
  - _path:_ /task
  - _args:_
  
                gensisBlockSignature: string
                groupId: string
            
  
---
  - **68.获取计划任务列表**
  - _method:_ GET
  - _path:_ /task/list
  - _args:_
  
                gensisBlockSignature: string
                limit?: number
                offset?: number
            
  
---
  - **69.获取计划任务记录**
  - _method:_ GET
  - _path:_ /task/record
  - _args:_
  
                gensisBlockSignature: string
                groupId: string
                limit?: number
                offset?: number
            
  
---
  - **70.获取任务模板**
  - _method:_ GET
  - _path:_ /task/temple
  - _args:_
  
                gensisBlockSignature: string
                groupId: string
            
  
---
  - **71.获取问题节点信息(数量)**
  - _method:_ GET
  - _path:_ /problemticNode/info
  - _args:_
  
                gensisBlockSignature: string
            
  
---
  - **72.设置提醒配置**
  - _method:_ PUT
  - _path:_ /notice/config
  - _args:_
  
                emailEnable: boolean
                cpu: number
                memory: number
                disk: number
                behindHeight: number
                noticeCycle: number
            
  
---
  - **73.获取提醒配置**
  - _method:_ GET
  - _path:_ /notice/config
  - _args:_
  
  
---
  - **74.获取节点详情**
  - _method:_ GET
  - _path:_ /node
  - _args:_
  
                name?: string
                hostname?: string
                gensisBlockSignature: string
            
  
---
  - **75.获取非节点总收益情况列表**
  - _method:_ GET
  - _path:_ /profits/list
  - _args:_
  
                keyword: string
                timestamp: string
                gensisBlockSignature: string
            
  
---
  - **76.获取节点收益情况列表**
  - _method:_ GET
  - _path:_ /profits/node
  - _args:_
  
                keyword: string
                timestamp: string
                gensisBlockSignature: string
                limit?: number
                offset?: number
            
  
---
  - **77.获取总收益**
  - _method:_ GET
  - _path:_ /profits/total
  - _args:_
  
                gensisBlockSignature: string
            
  
---
```
ROLE {
    /**超级管理员 */
    SUPER_ADMIN = 12,
    /**管理员 */
    ADMIN = 6,
    /**用户(开发者) */
    USER = 3,
}
CHAIN_API_PATH {
    /**批量绑定受托人 */
    SET_SYSTEM_DELEGATE_MULTI = 'post/api/system/setSystemDelegateMutli',
    BINDING_ACCOUNT = 'post/api/system/bindingAccount',
    SET_SYSTEM_KEY = 'post/api/system/setSystemKey',
    GET_SYSTEM_NODE_INFO = 'post/api/system/getSystemNodeInfo',
    SET_SYSTEM_CONFIG = 'post/api/system/setSystemConfig',
    GET_SYSTEM_CONFIG = 'post/api/system/getSystemConfigInfoDetail',
    SAFETY_CLOSE = 'post/api/system/safetyClose',
    GET_LAST_BLOCK = 'get/api/basic/getLastBlock',
    GET_SYSTEM_STATUS = 'post/api/system/systemStatus',
    GET_FORGING_REWARDS_BY_TIMESTAMP = 'post/api/basic/getForgingRewardsByTimestamp',
    // GET_SYSTEM_ADMIN = 'post/api/system/getSystemAdmin',
    // RESET_SYSTEM_ADMIN = 'post/api/system/resetSystemAdmin',
    // VERIFY_SYSTEM_KEY = 'post/api/system/verifySystemKey',
    // GET_SYSTEM_DELEGATES = 'post/api/system/getSystemDelegate',
    // GET_MACHINE_STATUS = 'get/api/system/getMachineStatus',
    // GET_SYSTEM_DELEGATE_MUTLI = 'post/api/system/getSystemDelegateMutli',
}
PACKAGE_TYPE {
    PC = 1,
    MOBILE = 2,
}
PACKAGE_OS {
    WIN32 = 'win32',
    LINUX = 'linux',
    IOS = 'ios',
    ANDROID = 'android',
}
```