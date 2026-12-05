# FEST7 考勤工资结算（静态前端）

这是给 GitHub Pages（或其他静态托管）用的前端。页面通过 `POST text/plain` 调用 Apps Script JSON API，不携带 Google Cookie，因此手机上登录了多个 Google 账号时也能打开，不会再出现「抱歉，目前无法打开该文件」。

## 使用

1. 在 Apps Script 中更新并重新部署 `Code.gs`（需包含 `doPost`），执行身份=我，谁可以访问=任何人。
2. 确认 `config.js` 里的 `API_URL` 指向该网页应用 `/exec` 地址。
3. 把本目录全部文件推送到 GitHub 仓库，在仓库设置里打开 Pages（例如主分支的 `/` 或 `/docs`）。仓库若发布在 `https://用户名.github.io/仓库名/` 这类子路径下也可直接使用，因为资源链接都是相对路径。
4. 员工打开 `index.html`，管理员打开 `admin.html`。

请勿把后台密码写进本仓库。首次部署后请在后台「数据与密码」页立即设置自己的密码。

## 安装到手机桌面（PWA）

本目录已作为可安装的网页应用：员工页与管理后台各有一份 manifest。在 Android Chrome 中可通过「安装到桌面」提示添加；在 iOS Safari 中通过分享按钮选择「添加到主屏幕」。

桌面名称：员工端「月结助手」（玫红底 F7 图标），后台「月结后台」（深墨底 F7 图标），主屏幕上一眼可分。

图标是「F7」斜体字标（路径化，不依赖字体），由工作目录 `icon-src/` 里的生成器产出，生成器不随网站部署。重新生成：

```bash
./make-icons.sh
```

会输出 `icon-192/512.png`、`icon-maskable-512.png`、`apple-touch-icon.png`、`favicon-32.png`、`favicon.svg`，以及对应的 `admin-*` 版本。改动任何静态文件后，请同时升级 `sw.js` 的 `CACHE_VER` 和 HTML 中的 `?v=` 版本号。

## 界面（v2 · FEST7 Ledger）

- 纯 HTML/CSS/JS，无框架。样式：`tokens.css`（设计变量 + 自带 Inter 数字字体 `fonts/inter-latin.woff2`）+ `app.css`（组件与页面）。
- 图标：`icons.js` 内联 Lucide（ISC 许可）SVG sprite，须在 `utils.js` 之前加载。
- 管理后台：总览 / 月度结算 / 审批 / 员工与基本工资 / 数据与密码。审批、驳回、删除有 5 秒撤销；关闭页面或切到后台时会立即发送未提交的操作。
- 员工页：首页选类型 → 分步表单 → 提交前核对 → 回执；后台入口在页脚「管理员入口」。

## 版本更新记录

`changelog.js` 是纯数据（数组，最新版本在最前）。后台「数据备份与密码」页显示全部条目，员工页页脚显示第一条的版本号。每次发布：在数组最前面追加一条，同时升级 `sw.js` 的 `CACHE_VER` 与 HTML 里的 `?v=`（V13.1 用 `?v=131`）。

V13.2：员工提交带 `requestId`（每次打开“确认提交”弹层生成，弹层内重试沿用）；后端用 CacheService 保存 6 小时，同一 ID 再次提交直接返回首次结果、不再写表。审批页对疑似重复申请显示标记（前端按已有数据计算，不写表）。`?v=` 为 `132`，`CACHE_VER` 为 `fest7-kaoqin-v13.2`。

V13.3：管理端安全加固（改密码后旧登录失效、登录最长 12 小时、默认密码必须先改且新密码至少 8 位）。后端 `/exec` 不再提供旧网页。`?v=` 为 `133`，`CACHE_VER` 为 `fest7-kaoqin-v13.3`。

V13.4：补班第 1 步（后端计算底座，前端无界面变化）；`?v=` 为 `134`，`CACHE_VER` 为 `fest7-kaoqin-v13.4`。

V13.5：补班第 2 步（后端规则与校验，前端无改动）。

V13.6：补班第 3 步（后台界面）：审批页「补班」筛选、可补余额面板、超额 / 冲突标记、服务器拒绝原因留在详情里；编辑弹窗支持补班（只按时间段）；总览、月度结算（补班小时 / 补班金额两列）、明细抽屉（剩余未补回工时）、确认单（补班明细）都计入补班。员工页仍没有补班入口（V13.7）。`?v=` 为 `136`，`CACHE_VER` 为 `fest7-kaoqin-v13.6`。

V13.7：补班第 4 步（员工提交页）：首页「补班」卡片（×1.0，不享受加班加成）；补班表单只按时间段、同一天，默认 18:15–20:15，预览带日期调用 `previewHours`，返回 `windowProblem` 时立即提示并阻止提交（服务器仍会检查）；规则说明加入补班。后端只改 `submitApplication`：补班提交成功时附带 `balance`（本人当月已批准请假 / 已批准补班 / 待审批补班含本条 / 剩余可补 / 超出），其他接口不返回余额；`APP_VERSION` 为 `V13.7`，`SCHEMA_VERSION` 仍为 `3`。`?v=` 为 `137`，`CACHE_VER` 为 `fest7-kaoqin-v13.7`。

V13.8：员工页新增意大利语（中文 / Italiano 切换，右上角）。新增 `i18n.js`（员工页专用：`t(key)` 文案表、`tx(msg)` 后端错误翻译表、语言保存在 localStorage `fest7_lang`；首次访问按 `navigator.language` 以 `it` 开头判断）。`utils.js` / `pwa.js` 里员工页用到的文字改为 `tr(key, 中文)`：后台页不加载 `i18n.js`，所以后台界面与以前完全相同。`submit.js` 全部文案改用 `t()`；发给后端的 payload 与语言无关。`manifest.webmanifest` 静态文字保持中文。后端不变。`?v=` 为 `138`，`CACHE_VER` 为 `fest7-kaoqin-v13.8`。
