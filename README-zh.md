# GodsEye（中文）
英文版请参见 [README](README.md)。

## 简介
BFMeta 链上数据分析与监控套件，包含 Angular/Ionic 前端与 Koa 后端，支持链数据导入、指标可视化、告警通知，多平台打包。

## 使用
1) 配置：编辑 `config/baseConfig.json`，填写超级管理员、`mongoDb.user`、`mail`，必要时修改端口；启用 HTTPS 时在 `ssl/` 放置 `privatekey.pem` 与 `certificate.pem`。
2) 启动：
   - Windows：双击 `godeyes.exe`
   - Linux：`./godeyes`
   看到 `server start!` 且无 error 即成功。
3) 开发模式：`npm run start`（前后端并行），或分开运行 `npm run start:server` / `start:client`。
4) 生产构建：`npm run prod:win` / `prod:linux`，附加 `:zip` 生成分发包。
5) 链数据导入：
   - 启动后会生成 `chainData/`。
   - 使用 `mongodump` 导出节点数据后打包 zip，命名为 `bnid_chainName_magic.zip`（例：`c_bfchain_LE4EE.zip`）。
   - 将 zip 放入 `chainData/`，导入完成后压缩包会被删除，请自行备份。

## 贡献规范（简要）
- 前后端分层：业务逻辑在 Koa 服务，前端组件保持展示/交互职责（SRP/KISS）。
- TypeScript 严格模式，不新增 `any`/`@ts-ignore`；公共工具集中于 `server/common` 或前端共享服务，避免重复（DRY）。
- 新增 API/事件需同步更新前端调用与中英文文案；重要配置写入 README 或 `conf` 注释。
- 构建前运行 `npm run build:server` 与 `npm run build:client`，提交前至少完成一次 `npm run prod` 的最小验证。
