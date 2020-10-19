## 部署

### 启动

1. 打开本项目中的 config/baseConfig.json 文件
2. 在 userInfo 中配置超级管理员账号
3. 在 mongoDb.user 中配置数据库账号
4. 在 mail 中配置邮箱服务信息(用来发送邮件)
5. (可选)在 ports 下配置端口号,已有默认值
6. 如果开启了 https 服务,则需要在本项目的 ssl 目录下存放 2 个文件(1.ssl 私钥文件,改名为 privatekey.pem, 2.ssl 证书文件,改名为 certificate.pem)
7. 一切就绪,接下来我们根据不同的操作系统来启动上帝之眼
   - windows:直接双击 godeyes.exe
   - linux:进入项目根目录,执行命令 ./godeyes
8. 控制台或者日志(存放在项目 logs 目录下)看到 server start! 字样,并且没有 error 的输出,则代表启动成功

## 其他

### 链数据存放说明

说明:
使用本产品的数据分析功能之前需要先将节点程序的数据放在本产品的 chainData 目录下,之后方可使用导入功能

操作:

1. 上帝之眼程序正常启动后会在根目录生成一个名字为 chainData 的文件夹
2. 将节点程序的数据通过 mongodump 导出后,在数据(就是存放 bson,json 的这一层目录,即没有任何外层目录)所在目录将所有文件压缩为一个 zip 格式的文件
3. 将文件重命名为创世块签名(height=1的block的signature字段),如 当前链的创世块签名为 178d700201c817e15388d1605bd78e523e2f7b36ba0bc6a7812f919e97bfe1a87613e6384a1d3c8def2a4b41d8dd191095c9d798ab2447784879d2f28982d505,则文件名为 178d700201c817e15388d1605bd78e523e2f7b36ba0bc6a7812f919e97bfe1a87613e6384a1d3c8def2a4b41d8dd191095c9d798ab2447784879d2f28982d505.zip
4. 将压缩文件复制到上帝之眼根目录的 chainData 文件夹中

* 注意,数据导入成功后会将压缩文件删除!重要数据请自己保存一份


### 前端打包相关资源
#### android
    - Windows + R 打开 mstsc
    - 地址： 192.168.110.178
    - 账号： IFMCHAIN\android
    - 密码： Passw0rd
#### ios
    - VNC viwer
    - 地址： 192.168.250.70
    - 密码： 1234
    - 登录账号： bngj
    - 登录密码： 123456
    
- 注意,数据导入成功后会将压缩文件删除!重要数据请自己保存一份
