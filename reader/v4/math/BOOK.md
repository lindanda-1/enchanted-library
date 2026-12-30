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
