# 我的待办清单

一个自用的跨设备同步 PWA 待办应用：生活/工作分区、颜色标记、重要/紧急四象限、紧凑小组件视图、微信链接和二维码分享。

## 本地运行

```powershell
npm install
npm run dev
```

本地第一次打开可以选择“先用本地演示”。本地演示不会跨设备同步。

## 无账号同步方式

这个应用不需要注册或登录账号。真实同步使用一个私人同步码：

1. 前端保存你输入的同步码。
2. 每次读写任务时，前端把同步码发给 `/api/*`。
3. Vercel API 校验同步码。
4. 校验通过后，API 用服务端 Supabase key 读写同一个 workspace。

不要把 `SUPABASE_SERVICE_ROLE_KEY` 或 `SYNC_KEY` 写进前端代码。

## Supabase

1. 创建 Supabase 项目。
2. 打开 SQL Editor。
3. 执行 `supabase/migrations/202605190001_initial_schema.sql`。
4. 在项目设置里复制 `SUPABASE_URL` 和 `service_role` key。

## Vercel 环境变量

部署时配置：

```text
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SYNC_KEY=your-long-private-sync-code
SYNC_WORKSPACE_ID=personal
VITE_SYNC_API_URL=
```

`VITE_SYNC_API_URL` 留空即可使用同域 `/api`。如果前端和 API 分开部署，再填写 API 域名。

## 微信使用

部署后打开应用的“分享”页：

1. 复制应用链接或保存普通二维码，发给自己的微信。
2. 在手机或平板微信里打开链接。
3. 用浏览器打开后添加到主屏幕。
4. 第一次输入同步码，或使用“私人设备链接”二维码快速写入同步码。

私人设备链接包含 `#sync=...`，等同于钥匙，只发给自己的设备。

## GitHub Pages 静态部署

如果不使用 Vercel，可以构建成直接连接 Supabase 的静态版本：

```powershell
$env:VITE_BASE_PATH="/personal-todo-pwa/"
$env:VITE_SUPABASE_URL="https://your-project.supabase.co"
$env:VITE_SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
$env:VITE_SYNC_KEY="your-private-sync-code"
$env:VITE_SYNC_WORKSPACE_ID="personal"
npm run build
```

这种模式会把 Supabase key 打进前端 bundle，只适合个人自用或你明确接受 key 暴露的场景。

## 验证

```powershell
npm run test:run
npm run build
```
