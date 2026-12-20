# 拾光书桌 · 魔法藏书阁 V4.0

本目录在独立仓库中复用之前的五下阅读器、三科书桌场景和 V3 的原始科学课。首页模板须先构建。无需改动 V3 的源码、媒体或发布分支。

## 体验

点左侧任意书本或右侧书签，等封面落稳后再点一次打开。书签恢复上次阅读位置，直接点书从头开始。点击页边或拖动上下书角翻页，松手决定回弹或继续。可用左右方向键。目录按电子页序索引，底部页码可跳转。放大后支持拖动、滚轮、双击。阅读时右上角切换专注视角，问号内可选择画质。退出实验回到当前页，放回书堆会合书并复位。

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

网页构建仅允许原创书页、V3 科学素材和已有授权媒体。首页只请求桌面和封面，进入科学课才按需载入独立实验页。原语文数学互动讲解《村晚》和《观察物体（三）》属于原创体验页。它们不代表完整教材。不要将网页构建直接部署到现有正式站。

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
