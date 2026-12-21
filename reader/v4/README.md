# 拾光书桌 · 魔法藏书阁 V4.1.1

本目录在独立仓库中复用之前的五下阅读器、三科书桌场景和 V3 的原始科学课。首页模板须先构建。无需改动 V3 的源码、媒体或发布分支。

## 体验

点左侧书堆上任意书脊或右侧书签，等封面落稳后再点一次打开。书签恢复上次阅读位置，直接点书从头开始。点击页边或拖动上下书角翻页，松手决定回弹或继续。可用左右方向键。目录按电子页序索引，底部页码可跳转。放大后支持拖动、滚轮、双击。阅读时右上角切换专注视角，问号内可选择画质。退出实验回到当前页，放回书堆会合书并复位。

桌面优先对页，窄屏单页。WebGL 不可用时保留平面阅读，实验需 WebGL。系统减少动态效果选项可跳过过渡。音效由 Web Audio 本地合成。

## 构建与检查

使用带中文字体的 Chromium、Python 3.9+、Playwright 和 Pillow。如果已有系统 chromium 则优先使用。首次构建从本仓库 V3 的绘图画布取得科学书封面和 12 张内页，图像缓存不入库。以下命令从仓库根目录执行。输出目录必须为空且在仓库外。

```sh
python3 -m pip install playwright pillow
python3 -m playwright install chromium
python3 tools/build.py
python3 tools/build.py --check
python3 reader/v4/build.py /dev/null ../studio/index.html --web --showcase
python3 reader/v4/test_web.py ../studio
```

公开网页构建仅允许原创书页、V3 科学素材和已有授权媒体。首页只请求桌面和封面，首次做实验才载入 science.js。模型从当前书页升起，原画布保持可见，退出后恢复原插图。原语文数学互动讲解《村晚》和《观察物体（三）》属于原创体验页。它们不代表完整教材。不要将网页构建直接部署到现有正式站。

## 个人原页入口

只使用本人有权在本地阅读的五年级下册原页。每册以原始电子页序 1.jpg 至 132.jpg 存储，保留封面、封底、标记和缺页空位。单文件构建逐张验证已确认的 SHA-256，未知文件会被拒绝。增加校验值前须人工核对原书版本和页序。跳过缺口时必须先点选确认。

| 学科 | 人教社原书编号 | 本地文件夹 | 已核对 | 仍缺 |
|---|---|---|---|---|
| 语文 | [1211001502191](https://book.pep.com.cn/1211001502191/) | yw 或 语文 | 1–31、128–132 | 32–127 |
| 数学 | [1221001502141](https://book.pep.com.cn/1221001502141/) | sx 或 数学 | 1–30、128–132 | 31–127 |

```sh
python3 reader/v4/build.py ../materials ../personal.html --allow-partial
python3 reader/v4/test_reader.py ../materials ../personal.html
```

个人成品、原图、个人验收截图均留在受控的仓库外目录。校验清单只证明与已取得文件一致。出版编号不能证明台州某校正在使用该版教材。

## 代码入口

- `build.py` 复用 `src/book.js` 的网格、弧长积分和纸声。构建时检查适配位置。
- `scene.js` 管理相机、书堆、光影、纸张曲面和双面贴图。 `turn.js` 负责拖拽、取消、速度和翻页。 `effects.js` 负责取放与合书音效。
- `desk.js` 管理阅读状态、书签、目录和缩放。 `books.json` 描述原书页序。 `images.js` 负责离线图像缓存。
- `science.py` 和 `lab.js` 连接六个原有实验。 `activities.js` 处理互动入口和退出。 `lessons.js` 保留已制作的语数活动。

## V4.1 本地 PDF 试验入口

[公开测试入口](https://enchanted-library-v40.nirenlin.chatgpt.site/v4-1.html) 与 [V4.0 桌面](https://enchanted-library-v40.nirenlin.chatgpt.site/) 分开。线上构建仍只包含已允许的工作室内容。个人单文件检查点继续用本地原页，不依赖 PDF 解析库。

1. 点「我的书签」底部的「导入本地 PDF」，选择语文或数学。只选已获合法本地使用权的文件。
2. 核对首尾预览图、总张数和版本后确认。文件名及 PDF 标题中的明显科目或册次冲突会被拦截。书名检查不能代替封面、版权页、目录和地区用书核验。
3. 勾选保留可在当前浏览器中续读。取消勾选则本次会话使用。移除本地教材会恢复导入前的书。设备里的原文件不受影响。浏览器隐私模式、存储空间或清除站点数据会影响保存。
4. 原文、公式和图片按 PDF 页序等比渲染。页码即 PDF 页序。优先读取 PDF 内置目录，缺少时提供分段跳转。未知版次不匹配预置互动热点。

`local-pdf.js` 按需使用同源 PDF.js，数据传入本机 Worker，预览首尾页后按阅读位置逐页渲染，邻页串行预取，限制缓存和临时 URL。导入文件和 PDF 目录文本不会被写入网页源码。

测试需在仓库外准备两个有权使用的下册 PDF 和一个标题明确为上册的拦截样本。下例总数应改为文件实际页数。

```sh
python3 reader/v4/test_pdf.py ../studio ../yw.pdf ../sx.pdf ../wrong.pdf --yw-count 36 --sx-count 35
```

## V4.1.1 个人在线验收

在仓库外的空目录构建，仅限访问范围已确认只有本人、文件也受同一访问限制的独立站点。不要将此目录推送到 GitHub、正式站或任何公开存储。公开版继续使用上面的 `--web --showcase`。两个构建开关互斥。

```sh
python3 reader/v4/build.py ../materials ../private-preview/index.html --personal-preview --allow-partial
python3 reader/v4/test_web.py ../private-preview --personal --capture ../private-proof
python3 reader/v4/test_pdf.py ../private-preview ../yw.pdf ../sx.pdf ../wrong.pdf --personal --yw-count 10 --sx-count 10
```

启动只读取桌面和三张封面。点击绿色书脊，待书落桌后点封面，跳至第 7 张并点显微镜。语文第 9 张可进入《村晚》，数学第 8 张可进入《观察物体（三）》。这里的数字均为电子页序。书页未收录时保留断点提示。导入其他版次 PDF 后不套用预设互动位置。

个人网页验收会检查清单中的每张图、四段视频和站内请求，检查三本书的实际点击区域，并断言实验期间保留相同的书页画布、没有内嵌页面。测试服务只绑定本机回环地址。不得把原页、个人预览产物或截图放进源码目录。
