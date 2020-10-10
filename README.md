## 配置文件

### 配置文件说明

1. api.json 为接口的路径，后续拓展使用，目前不需要更改
2. baseConfig.json 中配置了节点的密码，以及账户的信息, 端口信息，超时时间
3. delegatesSecret.json 中配置了所需要绑定的身份的私钥
4. ip-delegate.json 中配置了 ip 与身份对应的关系
5. ips.json 中配置了所有的 ip

### 使用说明

1. 修改 baseConfig.json userInfo 下的用户名及密码，并设置权限为管理员或普通用户。修改端口号，blockChainPort 在正式网络为 9003
2. 将身份的密钥拷贝至 delegatesSecret 中
3. 将 ip 列表拷贝到 ips 中
4. 运行 godeyes.exe, 根据配置的 ip 打开网址 http://127.0.0.1:port

### https 服务器需要给浏览器加配置 --ignore-certificate-errors --allow-running-insecure-content

### 链数据存放说明

1. 上帝之眼程序正常启动后会在根目录生成一个名字为chainData的文件夹
2. 将节点程序的数据通过mongodump导出后,在数据(就是存放bson,json的这一层目录,即没有任何外层目录)所在目录将所有文件压缩为一个zip格式的文件
3. 将文件重命名为链名,如 当前链magic为 FHO44IAJ4Z,则文件名为 FHO44IAJ4Z.zip
4. 将压缩文件复制到上帝之眼根目录的chainData文件夹中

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
    