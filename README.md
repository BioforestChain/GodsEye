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
