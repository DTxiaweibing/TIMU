# 老夏软件站（TIMU 仓库 · GitHub Pages）

> 线上地址：https://dtxiaweibing.github.io/TIMU/

本仓库的 GitHub Pages 现在托管 **老夏软件站**（夏卫兵的个人软件展示与下载站）：首页、7 个应用详情页、关于与下载帮助页、404。

站点是纯静态 HTML/CSS/JS，源码与内容真源在本地 `D:\想法\laoxia-software`（改文案/截图后运行 `pwsh tools/deploy-timu.ps1` 同步到本仓库再提交推送）。

## 目录说明

### 站点文件（由 `laoxia-software` 构建生成，不要手改）

```
index.html  about.html  404.html  sitemap.xml  robots.txt  .nojekyll
apps/*.html            7 个应用详情页
assets/                CSS / JS / 图标 / 截图 / favicon
```

### App 线上数据（必须保留，不要删！）

「小棚养虾」App 运行时从本仓库 Pages / raw 读取这些文件：

| 文件 / 目录 | 用途 |
|---|---|
| `banner.json`、`banners/` | App 首页轮播图配置与图片（`banner-update.yml` 自动更新 MD5） |
| `promo/event1~4.html`、`promo/reset-password.html` | 轮播图跳转活动页、重置密码页 |
| `knowledge_base.db`、`knowledge_base_version.json` | App 本地知识库更新（`build_knowledge_base.yml` 自动构建） |
| `update.json`、`12345.cfg` | App 版本更新检查 |
| `ai_key.txt`、`qweather_key.txt` | 智能问答 / 天气接口配置（App 从 Pages 读取） |
| `price.json`、`price.xlsx`、`update_price.py` | 行情数据（`generate-json.yml` 自动生成 price.json） |
| `kb_source/`、`adapter/`、`merged_model/` | 知识库构建源码与模型（训练/合并用） |
| `对虾养殖考题_最终版.txt`、`国考题库.txt`、`小初高必知文史典故常识.txt` | 题库源文件 |
| `privacy.html.html`、`reset-password.html` | 历史页面（保留兼容旧链接） |
| `.github/workflows/banner-update.yml`、`build_knowledge_base.yml`、`generate-json.yml`、`merge_lora.yml` | GitHub Actions 自动任务 |

> 已移除旧版「养虾助手」落地页专用的 `详细介绍.html`、`images/`、`icons/`、`download/`、`service-worker.js`、`manifest.json` 以及 `update-to-download.yml` 工作流。

## 更新站点流程

```powershell
# 1. 在源码目录改内容 / 补截图
cd D:\想法\laoxia-software
#   编辑 data/apps.mjs，截图放 D:\想法\site-assets 后 python tools/sync-shots.py

# 2. 构建 + 自检 + 同步到本仓库
pwsh tools/deploy-timu.ps1

# 3. 在本仓库提交并推送，等 1–2 分钟 Pages 自动发布
cd D:\TIMU
git add -A
git commit -m "站点更新"
git push origin main
```
