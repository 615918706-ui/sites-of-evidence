# 听萍气和读书会 · 网页版

和小程序同一套界面的手机网页：首页轮播、活动与详情、企业文化、相册灯箱、报名、成功页，以及工作人员名单。桌面打开时，页面收在中间一条手机宽度的栏里。

纯静态 HTML / CSS / JS，没有构建步骤。文案和照片在 `js/data.js`，对应小程序的 `config/club.js`。资源路径都是相对的，可以挂在 `/book-club/` 这类子目录下。

品牌名是听萍气和读书会。标识在 `assets/brand/`（原文件裁切、压缩，另有浅色底用的反白稿 `logo-light.png`）。配图是品牌指南里的卷轴风格照片。色板与字体栈按指南：淡纸黄 `#FEF3D5`、暖橙 `#DD7913`、青草 `#99BE3B` 作点缀；中文标题用楷体，正文用仿宋，界面用等线，英文用 Calibri。手机没有这些字体时会落到宋体或苹方。

## 现在就能看

现有站点从 `main` 分支的仓库根目录发布。这个网页只是子目录，合并之后地址是：

https://615918706-ui.github.io/sites-of-evidence/book-club-web/

合并前不要用 GitHub Actions 把本分支发布成 Pages，那会换掉根目录上已有的站点。合并前可先打开这条预览（不改现有站点）：

https://raw.githack.com/615918706-ui/sites-of-evidence/cursor/book-club-miniprogram-145f/book-club-web/index.html

若页面先出现 “Open the page”，点一次即可进入。这是托管方对第三方网页的确认，不是读书会自己的步骤。

本地预览：

```bash
cd book-club-web
python3 -m http.server 8765
```

打开 http://127.0.0.1:8765/#/home 。用文件协议直接双击 `index.html` 时，部分浏览器会拦截脚本，请走本地服务器。

## 页面

| 地址 | 内容 |
| --- | --- |
| `#/home` | 首页、轮播、入口 |
| `#/activities` | 活动介绍 |
| `#/activity/活动id` | 活动详情 |
| `#/culture` | 企业文化 |
| `#/gallery` | 活动照片，点击全屏预览 |
| `#/signup` | 报名。可用 `?activity=活动id` 预选场次 |
| `#/success` | 报名成功 |
| `#/privacy` | 隐私说明 |
| `#/admin` | 工作人员名单、导出 CSV、删除 |

底部五个标签与小程序一致。详情、成功、隐私、管理页没有标签栏，左上角可以返回。

## 替换内容

只改 `js/data.js`：名称、口号、活动、文化、相册、隐私邮箱、占位提示。照片默认是 `assets/photos/01.jpg` 到 `04.jpg`，覆盖同名文件，或把路径改成 `https://` 地址。

示例图与小程序相同，是生成的暖色静物，正式使用前请换成自有摄影。

`showPlaceholderNotice` 设为 `false` 可关掉顶部示例提示。

## 报名存在哪里

默认 `api.mode` 是 `'local'`。提交写在这台浏览器的 `localStorage`，键名 `shiguang_signups_v1`。同一手机号加同一场次不能重复报名；失败重试不会变成两条。

工作人员页在 `devPreviewAsAdmin: true` 时直接打开。导出的是带 BOM 的 CSV，Excel 可以打开中文。范围跟当前筛选一致。

这只是演示。清站点数据或换浏览器，名单就没了。

## 以后接到真正的接口

在 `js/data.js` 里改成：

```js
api: {
  mode: 'http',
  baseUrl: 'https://你的域名/api/bookclub',
},
```

`js/api.js` 会 `POST` JSON：`{ action, ...字段 }`。`action` 与小程序云函数 `bookclub` 相同：

| action | 作用 |
| --- | --- |
| `submit` | 校验通过后的报名。含 `clientRequestId`，同一请求重试应返回原记录 |
| `list` | `{ activityId }` 可为空，表示全部 |
| `export` | 返回 `{ ok, csv, fileName, count }`，或云存储的 `tempFileURL` |
| `remove` | `{ id }` |
| `whoami` | `{ ok, isAdmin }` |

服务端仍要自己做校验和「手机号 + 活动」去重，不要只信浏览器。微信云函数如果只给小程序调用，需要再包一层 HTTP（云托管、云函数 HTTP 访问，或你自己的后端）再填 `baseUrl`。

`devPreviewAsAdmin` 只影响本地模式。接上接口后，是否能进管理页以 `whoami` 为准。
