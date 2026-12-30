# 拾光书桌 · Math3D Engine 1.0

## 阶段一 · 接入核对

基线为 V4.2.14 的 533848f，已保留 test/v4.2.14 和本地备份分支 backup/pre-math3d-533848f。独立开发分支 dev/v4.3.0-math3d。

- 核对了已有上下册封面与目录、下册例题与练习。上册节选目录首项为《观察简单组合体》。下册数学 1221001502141，目录为电子第 6、7 张。第一单元《观察物体（三）》在印刷 2–4 页、电子 8–10 张，第五单元《图形的运动（三）》从印刷 83 页起。个人构建 71 张语数页 SHA-256 与 pages.sha256 一致。未增加教材下载。
- 下册第 2 页例 1 从正面看横排三格，先摆四块再加一块。例 2 正、左均为横排两格，俯视为左后、左前、右前三格。练习一还涉及阴影遮挡、画图、读位置上的块数和多种摆法。实验题中有原创变式。
- 本地 Three.js r160。scene.js、turn.js、desk.js 分管书桌/相机、拖翻、选书与阅读状态。activities.js 按书页选择入口。科学使用 lab.js 和独立 science.js，语文经 unit/catalog.js、poetry/reader.js 延迟加载。原 lessons.js 已有正交相机、限定五个位置的第 4 块实验和正面图，保留为经典练习。
- 沿用 workshop 模态容器及退出清理，课本继续保留在底层。新数学层使用独立正交相机、共享几何体、指针事件、按需绘制。打开内置数学书即进入实验，续读书签与外部 PDF 保留原阅读行为。数学入口独立加载，离线由 build.py 内嵌。个人版只进私有测试，源码与教材分开。
- 使用 AI-Skills-Lab fcdcbb9 的 Creative Director 和项目 tools/creative.py。技能索引还包含 papercraft、blender-claymation、handmade-stage-film、photo-to-ink-painting-skill、claude-drawing、hand-drawn、ink-wash-flat-poster 和 make-the-film。路由因简报中有“影片”推荐 make-the-film，语义复核排除预制影片及开场纸艺。库中未见专门的数学、UI 或投影校验技能。采用项目 Three.js、本地程序建模、Node 与 Playwright，未调用收费服务。
- 风险是左右镜像、投影平移误判、拆解改变实际坐标、模态框抢书页手势和 WebGL 上下文泄漏。用实际相机与独立计算交叉核对，分开显示状态和占用坐标，退出释放资源。

## 阶段二 · 搭建

model.js 使用整数坐标和不可变快照，限制为 6 × 6 × 6，拒绝越界、重叠及悬空。stage.js 共用圆角几何体与实例化网格，正交相机围绕模型旋转。input.js 通过射线与可见表面、底板求交。Node 模型测试通过，Chromium 试台拖动后从六块增加到七块，顶面落点 (2,2,3)。手机和多指在整合后验证。

## 阶段三 · 三视图

projection.js 从正面取 (x,−y)，左面取 (z,−y)，上面取 (x,z)，按视线保存前后顺序。三个视图共用模型的最小 x、z 作水平基准。平移不改变答案，镜像和前后差异可检出。每格可定位一列积木。Node 在 256 种高度组合上与项目的三个正交相机逐点对照，768 次校验通过。
