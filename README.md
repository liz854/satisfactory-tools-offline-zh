# 幸福工厂工具 · 离线汉化版（Satisfactory Tools Offline ZH）

基于 [Satisfactory Tools](https://github.com/SatisfactoryTools/SFTools) 修改的**纯前端、纯离线、官方简体中文口径**版本。游戏内中文译名对齐《幸福工厂》（Satisfactory）1.2.5.0 官方简体中文。

> **【不维护声明 · 一次性个人分享】**
> 本仓库与作者以后**不会进行任何维护**：不修复 Bug、不跟进游戏后续版本、不处理 Issue / Pull Request、不提供技术支持。仓库在发布后即设为 **Archived（已归档只读）** 状态，代码与 Release 仅供留存下载。想继续改进的任何人都可以按 MIT 许可证自行 Fork（后果自负）。

> **【版权与免责声明】**
> - 原项目代码版权归 **Tomáš Blatný（greeny）** 及原项目贡献者所有，采用 **MIT License** 授权（原文见 [`LICENSE`](./LICENSE)）。本修改版与原项目作者、原网站 `satisfactorytools.com` 无任何关联或背书关系。
> - 《Satisfactory（幸福工厂）》游戏名称、图标、地图与游戏数据等素材版权归 **Coffee Stain Studios AB** 所有。本项目为**非官方、非商业**的爱好者工具，与 Coffee Stain Studios 无任何关联或认可关系。
> - 软件按“现状”（AS IS）提供，不承担任何使用风险与担保责任；内置 `node.exe` 属 Node.js 官方未修改二进制（见 `release/` 打包说明）。完整法律与许可细节请阅读 **[NOTICE.md](./NOTICE.md)**。

---

## 一、直接下载使用（普通用户推荐，电脑不需要装 Node.js）

去本仓库右侧 **[Releases](../../releases)** 页面下载 `satisfactory-offline-zh.zip`（约 92 MB）：

1. **完整解压** zip 到一个文件夹里。
2. **双击 `启动离线版.cmd`**：包内已自带便携 `node.exe`（Node.js v22.23.4），你的电脑**装没装 Node.js 都能运行**，也不用 `npm install`。
3. 浏览器会自动打开 `http://127.0.0.1:8080/`（端口被占用会自动换端口），关闭弹出的命令行窗口即停止服务。
4. **直接双击 `app/index.html` 打不开**（浏览器安全策略禁止本地文件加载模块和 WASM），必须用启动脚本。

功能包含：1.2.5.0 与 1.2.5.0 (FICSMAS) 双版本规划器、本地 HiGHS WASM 求解、中英/缩写图鉴搜索、交互式地图与收集品图层、本地 `.sav` 存档进度导入（只读不修改存档）、`.sft` 方案导入导出与跨版本转换、15 篇中文帮助。
所有计算、存档解析与数据读取均在本机完成，无账号、无云同步、无分享链接、无统计上报。

> 本地存储说明：方案与设置保存在浏览器 `localStorage`（按 `127.0.0.1:端口` 隔离）。换浏览器、换端口或清理浏览器数据前，请先在规划器中导出 `.sft` 文件备份。

## 二、离线机制是怎么做的

- **前端拦截**：`apiUrl` 为空串，`OfflineOnlyInterceptor` 只放行同源 `/data/`、`/assets/` 请求，其余 `HttpClient` 请求一律在本地拒绝。
- **纯本地资源**：HiGHS（`highs.js` / `highs.wasm`）、流程图布局、存档解析 Web Worker、地图瓦片、版本数据与帮助文档全部打包在本地。
- **本地静态服务器（`release/server.js`）**：只用 Node 内置模块，只监听 `127.0.0.1`，`/v1/` 与 `/api/` 返回 404 JSON，防目录穿越，附带严格 CSP（`connect-src 'self'`）。
- 修复了原项目 `ngx-bootstrap` 下拉按钮 `href="#"` 在 `<base href="/">` 下点击整页跳回首页的问题（见 `src/main.ts`）。

## 三、从源码自行构建（开发者可选）

需要本机装有 Node.js 20/22（构建安装依赖阶段需要访问 npm registry）。

```bash
npm install
npx ng build --configuration production
```

- `angular.json` 中 `outputPath` 为 `{ "base": "dist", "browser": "" }`，产物直接生成在 `dist/` 根目录。
- 构建唯一的非阻断警告是 `PlannerStatusBarComponent` 的 SCSS 超过默认预算 1.20 kB，不影响运行（退出码 0）。
- 构建完成后，新建一个文件夹，把 `dist/` 里的全部文件复制为 `app/`，再把 `release/server.js` 和 `release/启动离线版.cmd` 放到 `app/` 同级目录，双击 `启动离线版.cmd` 即可运行（此时使用系统 Node.js）。
- 若需要做成自带 `node.exe` 的免安装成品包，额外把官方 Node 发行版的 `node.exe` 与 `LICENSE` 放入 `runtime/` 并命名为 `runtime/node.exe`、`runtime/LICENSE-NODE.txt` 即可。

## 四、汉化口径

实体名称与说明来自游戏 1.2.5.0 官方简体中文本地化（数据层物品 175、图纸 540、配方 835、建筑 538 全部覆盖）：构筑站、装配站、混料站、转化站、钦金、急速电线、钢筋混凝土梁、索莫晶体、梅瑟尔球、能量蛞蝓、能量碎片、粗石英等。替代配方保留官方 `替代：` 前缀。界面源码与本地运行时脚本 `src/assets/zh-i18n.js` 双轨汉化，该脚本无任何网络请求。

## 五、版权与许可

- 本修改版代码依 **MIT License** 分发（保留原项目 [`LICENSE`](./LICENSE) 版权声明）。原项目：Tomáš Blatný（greeny）及贡献者。
- 游戏素材与名称：© **Coffee Stain Studios AB**。非官方作品，无关联、无背书。
- 内置便携 `node.exe`：Node.js 官方发行版，MIT 及第三方许可随包附带（`runtime/LICENSE-NODE.txt`）。
- 详细免责、不维护与下架联系方式见 **[`NOTICE.md`](./NOTICE.md)**。
