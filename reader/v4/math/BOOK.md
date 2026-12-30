# Math3D 1.0.1 · 书页上的观察物体（三）

## 01 · 审查 96be6f2

人教五下第一单元，私人构建电子页 8–10。保留当前书签和样本入口，不给未识别 PDF 绑定实验。项目创意导演调度未命中程序三维技能，复核按显微镜同场约定，用已有 Three.js r160 实时计算。课文、教材图和个人截图不进仓库。

|问题|运行路径和根因|改法|
|---|---|---|
|容器|activities.js 的 openMath 在 workshop 模态框内挂载整个网页|模态框只隔离输入，透明，保留返回和键盘保护|
|书桌|activities.css 的实色底、遮罩和 lab.css 的不透明工作区盖住 scene|移除底色，复用 windowView|
|书本|desk.js 普通打开经过 choose / openCover / flip，#math 却直达 finish|两者共用抽书和翻页路径|
|世界|math/stage.js 自建场景和 WebGL 上下文，销毁时强制丢失上下文|借用阅读器的舞台和渲染器，仅释放自有资源|
|坐标|网格、拾取平面和标签假定单位坐标即世界坐标|在 reading 下按当前叶片采样，做局部到世界与逆变换|
|相机|正交相机与 eye 无关，无法保持书页透视|用同一 eye 入场，自由观察用透视，三向使用严格正交矩阵|
|光深|独立半球光、画在平板上的固定印记没有纸面和桌面受光信息|用原窗光、共享深度、曲面接影和桌面接影，保留清晰正投影|
|控制|全宽导航、任务栏和大块卡片占据视口|边缘工具、小型题卡、按需展开讲解|

基准截图 01-before 是上轮 test_math.py 的桌面运行记录。原窗景和木纹为摄影合成，书页、书芯和书脊有几何深度。可给桌面补深度接收面，无法从单张照片恢复所有杯子等静物背面。数学模型不去占用画面里的静物区域。

## 02 · 开书

desk.js 让 #math 从 choose 进入 openCover。Chromium 实测抽书、封面、双页 8–9 与搭积木按钮，临时延迟数学脚本以独立观察翻页终态。此步尚未改变数学渲染。

## 03 · 空间挂接

activities.js / css、desk.js、math/app.js、stage.js、lab.css 传入原 stage、renderer、reading、eye 和 windowView。手势层不生成 WebGL 上下文。按叶片顶点确定积木基准高，所有拾取经反投影和逆世界矩阵。Chromium 1280×800、390×844 首次合成实拍 03-anchor 与 03-phone。仍待补齐桌边支撑、接影、过渡和功能复测。

## 04 · 从纸面展开

build.py、activities.js、math/app.js、stage.js、新增 paper.js。沿原镜头展开，积木分批升起，网格与带支脚的边框随后展开。借用原方向光，曲面接影使用原叶片顶点缓冲，桌面用深度面和透明阴影材质。Chromium 通过 Playwright 时钟推进实际帧，04-rise5/8/11/14/20；5 个时点 gl.domElement.id 为 scene、父节点为 reading，1024 阴影图已生成。退出恢复 8–9 并释放节点、还原阴影开关。桌边备用块竖屏有裁切，待调整。

## 05 · 数学操作

math/input.js、paper.js、stage.js、app.js、layout.js、lab.css、activities.js、lessons.js、test_reader.py、test_math.py、math/probe.py、bench.py。桌面绿色加号块直接拖取，数学坐标仍为整数，旧五位置挑战共用原实验场。测试探针只在浏览器测试中捕获实际挂载参数。node math/test.cjs 验证 256 组 × 三方向、250 道变式。390×844 触控模拟跑通五实验、拖放、双指、拆解、保存和重进三次。桌面五实验至讲解通过，退出断言使用了隐藏控件的 innerText，改为比对原始 textContent 后安排全量复测。

## 06 · 镜头、材质和小屏

index.html 更新至拾光书桌 V4.3.1。math/stage.js、paper.js、app.js、lab.css、activities.js 调整，新增 math/test_book.py。正交观察在同一 eye 上过渡，以投影矩阵逆变换拾取。选择后放大，视线随选中块移动。纸上保留教学模型的清晰边缘，窗景沿用 windowView 分层虚化，并未给摄影静物补全体积或做逐像素镜头光圈模拟。模型表面增加细粒纹理，对照组各有支座。竖屏缩短控件间距，横屏保留可滚动工具。

浏览器实测 1280×800 原始书页、正面、左面、上面、经典练习，旋转与位移后验证父子矩阵，三个方向各自沿深度的两点屏幕偏差 < 0.001 CSS 像素。经典练习五个位置均点击，找到三种正确摆法，返回原六块。连续切换 844×390、360×640、390×844 后退出，锚点移除，课本恢复单页。初次 SwiftShader 与其他回归同时运行极慢，增加慢帧时临时降低 WebGL 像素比，停止后恢复原档，SVG 三视图不降采样。

## 07 · 回归和交付

从 reader/v4 运行，PRIVATE_BUILD 表示用原 build.py 构建的个人预览目录。脚本使用 Python Playwright 和本地 Chromium。截图与包含教材的部署包只在私人位置保存。

```sh
node math/test.cjs
python3 test_math.py "$PRIVATE_BUILD" --capture "$PRIVATE_PROOF/verified"
python3 math/test_book.py "$PRIVATE_BUILD" "$PRIVATE_PROOF/book"
python3 math/bench.py "$PRIVATE_BUILD"
python3 math/lifecycle.py "$PRIVATE_BUILD"
python3 test_web.py "$PRIVATE_BUILD" --personal --capture "$PRIVATE_PROOF/reg"
node test_ice_camera.js
(cd ../.. && python3 tools/build.py --check)
```

- A，抽书、封面、翻页、进入和收回通过。数学快捷入口 #math 和原书入口共用相同流程。恢复原有阅读张数，保留原数据键。
- B，实拍升起、接影、书外搭建、桌上绿色供给块、三向观察与收回。三维模型共用深度，标准方向由同一相机正交投影。摄影背景中静物没有全视角遮挡，焦外效果限于景别分层。虚实融合仍需用户视觉验收。
- C，最终私有构建 1280×800、390×844 两套 Chromium 回归均通过。五实验、桌上取块、仓库拖放、自由旋转、缩放、移动、删除、撤销恢复、复制、投影格定位、双模型比较、三图还原、隐藏与剖切、教师示范、存取、三次重入均覆盖。投影和题目测试见阶段 05。
- D，集成回归在桌面和手机模拟中跑过三书循环、科学六课进出、视频解码、语文《村晚》及原页翻页、书签。核对构建内 71 张个人教材原页与四段科学视频。另通过冰课镜头测试、原学习版构建一致性检查。最后的慢帧调节之后另跑了数学与跨尺寸专项，未逐课重测全部语文互动。
- 1100×730 Chromium SwiftShader 软件渲染，优化后单独测 40 帧键盘旋转，6 块约 9 次/秒，216 块约 12 次/秒。满载删除和撤销通过。两次测试的并发负载不同，不能计算加速倍数。未达到 60/30 目标，不代表硬件帧率。
- bench.py 用自动化定位页面元素时，18 次退出后观察到 DOM 节点数从 1142 增至 13655。为排除自动化持有元素的影响，新增 lifecycle.py 在页内触发 216 块满载进出并验证弱引用。第 1、9、18 次强制回收后，均为 1 文档、398 节点、43 监听器、0 个残留操作区，JS 堆 3.63、4.19、4.28 MiB。对照未复现节点累积，长期内存稳定性仍待实机验证。
- 站点版本 1 仅拥有者可访问，部署成功。托管预览中继 4173 超时，线上浏览器未复验。未实测 iPhone Safari 与安卓。公开源码不含教材或私人截图。原 test/v4.3.0 保留，未更新 main。
