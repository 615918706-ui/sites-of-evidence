# 昕萍气和读书会 · 微信小程序

公司读书会的原生小程序：首页轮播、活动介绍、企业文化、活动照片、报名，以及工作人员查看 / 导出报名。界面文案都是简体中文。

名称、文案和照片目前都是**示例**。首页顶部有一条提示，改完内容后把 `config/club.js` 里的 `showPlaceholderNotice` 设为 `false` 即可关掉。

用微信开发者工具打开的是本目录 `book-club-miniprogram/`，不是仓库根目录。

## 目录

```
book-club-miniprogram/
  app.js / app.json / app.wxss     入口、页面注册、tabBar、全局样式
  config/club.js                   名称、文案、活动、照片、云开发开关
  pages/                           首页、活动、详情、文化、相册、报名、成功、隐私、管理
  components/                      导航栏、空状态、隐私授权弹窗
  utils/                           校验、日期、本地模拟 / 云函数调用
  assets/photos/                   示例图片 01.jpg–04.jpg
  assets/icons/                    tabBar 图标
  cloudfunctions/bookclub/         报名、名单、导出、删除
```

色板在 `app.wxss` 最上方附近：底色 `#F3EEE6`，纸色 `#FBF8F4`，墨色 `#2C261F`，点缀 `#A68456`。

## 用开发者工具打开

1. 安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)（稳定版即可）。
2. 导入项目，目录选 **`book-club-miniprogram`**。
3. AppID 可以先用测试号，或游客模式。`project.config.json` 里现在写的是 `touristappid`，仅供本地预览。
4. 基础库建议 3.0 及以上（工程里写的是 3.7.1，工具会提示下载）。
5. 直接编译。默认 `useMock: true`，不需要云环境也能点完报名、在「工作人员入口」里看到名单。

底部五个标签：首页、活动、文化、相册、报名。管理页不在标签栏里，从首页最下方「工作人员入口」进入。

## 设置 AppID

1. 在 [微信公众平台](https://mp.weixin.qq.com/) 注册小程序，拿到 AppID。
2. 开发者工具右上角「详情 → 基本信息」里填入，或直接改 `project.config.json` 的 `appid`。
3. 不要把带有个人密钥的 `project.private.config.json` 提交到仓库（已在 `.gitignore` 里）。

## 替换名称、文案和照片

只改 **`config/club.js`** 即可换掉对外内容：

| 要换的东西 | 位置 |
| --- | --- |
| 读书会名称、公司名、口号 | `name`、`companyName`、`slogan`、`eyebrow` |
| 首页介绍、活动页导语、相册导语 | `intro`、`activitiesIntro`、`galleryIntro` |
| 轮播 | `heroSlides`（`kicker`、`title`、`activityId`、`src`） |
| 活动场次 | `activities`：`theme`、`book`、`author`、`date`（`YYYY-MM-DD`）、`time`、`location`、`address`、`status`（`open` 可报名，`ended` 已结束）、`capacity`、`cover`、`summary`、`description`、`bring` |
| 企业文化 | `culture` |
| 相册 | `gallery` |
| 报名选项 | `sources`、`maxAttendees`、`maxNotes` |
| 报名成功页 | `success` |
| 隐私说明 | `privacy`（含 `contactEmail`，请换成真实邮箱） |
| 题词 | `quote` |
| 分享封面 | `shareImage` |

星期由日期自动计算，不用手写。

标签栏四个字在 `app.json` 的 `tabBar.list[].text`，导航栏默认标题也在 `app.json` 的 `window.navigationBarTitleText`。

### 照片

示例图是四张生成的暖色静物，压成了 JPEG，只作占位。正式发布前请换成自有摄影，并自行确认肖像权、场地授权。

两种换法：

1. **覆盖文件**：用同名文件替换 `assets/photos/01.jpg` 到 `04.jpg`。建议长边约 1000 像素、单张 200KB 以内，主包要留在 2MB 以下。
2. **改地址**：把 `config/club.js` 顶部 `photos` 里的路径改成 `https://…` 或云存储 `cloud://…`。
   - `https` 图片必须把域名配进小程序的 downloadFile 合法域名。
   - `cloud://` 需要先关掉 `useMock` 并完成下面的云开发初始化，否则图片加载不出来。

首页、活动封面、相册、分享图都读这同一份配置，改一处即可。

## 本地预览（不连云）

`config/club.js`：

```js
useMock: true,
devPreviewAsAdmin: true,
```

- 报名写在本机缓存，键名 `shiguang_signups_v1`。清缓存或删小程序后名单会消失。
- 同一手机号 + 同一场次不能重复提交；失败重试不会变成两条。
- `devPreviewAsAdmin: true` 时，「工作人员入口」直接以管理员身份打开。
- 报名页会标明「本地模拟已开启」。

要模拟「非管理员」，把 `devPreviewAsAdmin` 设为 `false`。

## 开通云开发

1. 开发者工具顶部「云开发」，开通并创建一个环境（建议选上海或离用户近的地域）。免费额度一般够读书会使用，以控制台显示为准。
2. 记下环境 ID。可以填进 `config/club.js` 的 `cloudEnvId`；留空则使用工具里当前选中的默认环境。
3. 把 `useMock` 改为 `false`，`devPreviewAsAdmin` 改为 `false`。
4. 重新编译。此时 `app.js` 会调用 `wx.cloud.init`。

小程序**不直接读写数据库**，只调用名为 `bookclub` 的云函数。请把数据库权限收紧，避免用户绕过校验自己改名单。

## 创建集合

云函数第一次写入时会自动创建集合，也可以事先在云开发控制台手动建好：

| 集合 | 用途 |
| --- | --- |
| `signups` | 报名记录 |
| `signup_locks` | 按「活动 + 手机号」占位，防止并发重复提交 |

权限建议两者都设为 **所有用户不可读写**。云函数使用管理端权限，不受这条限制。

数据量上来之后，可以再为 `signups` 建索引：`createdAtMs` 降序，以及 `phone + activityId`。当前代码在云函数里取出后排序，几百条以内不依赖索引。

一条报名大致包含：姓名、手机号、公司或职业、活动 id / 标题 / 时间、人数、了解渠道、备注、同意时间、提交时间、openid。openid 只存在库里，管理页和导出表都不展示。

## 部署云函数

1. 在开发者工具里展开 `cloudfunctions/bookclub`。
2. 若提示选择云环境，选上一步创建的环境。确认 `project.config.json` 里有 `"cloudfunctionRoot": "cloudfunctions/"`。
3. 右键 `bookclub` → **上传并部署：云端安装依赖**（会安装 `wx-server-sdk`）。
4. 云函数运行环境选 Node.js 16 或 18。

`cloudfunctions/bookclub/index.js` 按 `action` 分发：

| action | 作用 |
| --- | --- |
| `whoami` | 返回 openid，以及是否管理员 |
| `submit` | 校验、去重、写入 `signups` |
| `list` | 管理员拉取名单 |
| `export` | 管理员生成 CSV 并上传到云存储 |
| `remove` | 管理员删除一条，并放开该手机号的再次报名 |

重复提交：

- 同一 `clientRequestId` 的重试返回原来的记录，不会插第二条。
- 同一手机号 + 同一 `activityId` 再次报名，返回「你已报名这场」。
- 用锁记录挡住同时点两次。锁超过两分钟仍没有对应报名时，会提示再试一次。
- 同一个微信最多保留 30 条报名。

人数上限、备注长度在云函数 `config.js` 里也有一份，改的时候请和 `config/club.js` 的 `maxAttendees`、`maxNotes` 一起改。

## 查看和导出报名

1. 首页底部「工作人员入口」。
2. **第一次在真机上**：页面会提示无权限，并显示当前微信的 openid。点「复制 openid」。
3. 把 openid 填进 `cloudfunctions/bookclub/config.js` 的 `adminOpenids`（可填多人）。
4. 重新上传部署云函数。再进管理页就能看到名单。
5. 可以按场次筛选。下拉刷新。
6. 「导出表格」生成 UTF-8 CSV（带 BOM，Excel 和 WPS 能正确打开中文）。导出范围跟当前筛选一致；选「全部」即全部场次。
7. 生成后点「转发 CSV」，在手机微信里发给自己。开发者工具的模拟器常常无法转发文件，这是工具限制，用预览在真机上试。
8. 云存储路径形如 `exports/signups-日期时间.csv`，临时链接约两小时有效。文件 ID 会一并返回，管理端用 `wx.cloud.downloadFile` 下载，不依赖把云存储域名配进 download 合法域名。
9. 每条记录上的「删除」会同时去掉去重锁。用户来信要求删除时用这个操作，然后可以在数据库里再确认一次。

线上是否管理员，**只看云函数配置**。小程序端改名单没有用，因为名单接口会在云函数里再次核对 openid。

## 用户隐私保护指引

本小程序收集的是用户**手填**的个人信息，没有调用 `getPhoneNumber`。即便如此，只要收集姓名、手机号，上线前就必须在公众平台声明。

建议步骤：

1. 登录微信公众平台 → 设置 → 服务内容声明 → **用户隐私保护指引**。
2. 按收集情况勾选并填写用途，至少包括：
   - **手机号**：用于读书会报名、座位确认和活动前通知。
   - 若平台提供自定义信息类型，补充：**姓名、公司或职业、参加人数、了解渠道、备注**。用途同上，仅用于这一次活动的联络。
3. 不要勾选你没用到的能力（位置、通讯录、相册、选中的文件等）。
4. 指引里的联系方式和 `config/club.js` → `privacy.contactEmail` 使用同一个真实邮箱。
5. 小程序内的《隐私说明》（`pages/privacy/privacy`，内容来自 `privacy` 配置）要和公众平台指引一致：收集什么、用来做什么、存在微信云开发、活动结束满 12 个月或用户来信后删除、可以要求查阅和删除。
6. 报名必须勾选同意，否则不能提交。
7. 工程已打开 `__usePrivacyCheck__: true`。若以后调用了官方隐私接口，报名页里的 `privacy-popup` 会响应 `wx.onNeedPrivacyAuthorization`。手填表单本身不强制弹出该窗，但平台审核仍以你在后台提交的指引为准。
8. 数据库保持「所有用户不可读写」。不要在小程序里用 `wx.cloud.database()` 直接查询 `signups`。

和隐私相关的产品约定也写在说明页里：名单不公开、不出售；导出表不含 openid；管理员可以删除单条记录。

## 分享

各页实现了转发给朋友，以及分享到朋友圈。默认打开首页。活动详情分享时带上该场 id 和封面。管理页即使用户转发，打开的也是首页。

## 上线前检查

- [ ] `config/club.js` 中的名称、公司、地址、邮箱、活动和照片已换成真实内容
- [ ] `showPlaceholderNotice` 为 `false`
- [ ] `useMock` 为 `false`，`devPreviewAsAdmin` 为 `false`
- [ ] `project.config.json` 的 `appid` 已换成正式 AppID
- [ ] 云环境已开通，`bookclub` 云函数已部署
- [ ] `cloudfunctions/bookclub/config.js` 的 `adminOpenids` 已填入工作人员 openid
- [ ] `signups` 与 `signup_locks` 权限为所有用户不可读写
- [ ] 公众平台《用户隐私保护指引》已发布，并与小程序内说明一致
- [ ] 真机走通：报名 → 成功页 → 工作人员查看 → 导出 CSV → 删除后可再次报名
- [ ] 用同一手机号对同一场再报一次，应提示已经报过

主包体积请留在 2MB 以内。当前示例图合计约 350KB。若以后照片变多，把相册放进分包，或改为云存储地址。
