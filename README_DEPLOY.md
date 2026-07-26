# 魔法自律学院 RPG PWA · 上线前检查清单

## 本地验证

```bash
pnpm install
pnpm run build
pnpm run preview
```

打开预览地址后建议验证：

- 首次进入会显示「开启你的魔法自律冒险」引导弹窗。
- 底部导航包含：冒险 / 委托 / 炼金 / 商店 / 契约。
- 羊皮纸便签可拖入炼金炉生成悬赏委托。
- 点击「结束今日冒险 / 封账」会先确认总支出；低于安全线时弹出 Canvas 刮刮乐。
- 商店可购买生命恢复药剂与魔法护盾，并保存到本地状态。
- 契约页清楚说明 Webhook / Token 与隐私策略。
- 断网刷新后可进入已缓存的应用壳或离线页。

## 部署建议

### Vercel

- Framework Preset：Vite
- Build Command：`pnpm run build`
- Output Directory：`dist`

### Netlify

- Build Command：`pnpm run build`
- Publish Directory：`dist`
- `public/_headers` 会被复制到 `dist/_headers`，用于缓存与基础安全响应头。

## PWA 注意事项

- 生产环境必须使用 HTTPS，浏览器才会启用完整的 Service Worker 与安装能力。
- `public/manifest.webmanifest` 已包含 SVG、192px、512px 图标。
- `public/sw.js` 使用离线优先应用壳缓存；更新版本时建议同步更新 `CACHE_NAME`。

## 隐私默认值

- 当前 MVP 默认只使用 `localStorage` 保存用户状态。
- Webhook URL 与 Token 仅保存在本地。
- 除非用户主动配置后端契约，否则不会向外部服务上传任务、账本或属性数据。
