# 桑阴下 · 《四时田园杂兴》（其三十一）

范成大原诗采用课内四句。阿禾、她的独白、铅笔桥、伙伴的具体分工、发芽到结瓜的延时画面为教学创作。诗中只写孩子学着种瓜。灯下呈现手工绩麻，织物小样表示搓线以后的用途。

## 画面与程序

- 使用 AI-Skills-Lab 的创意导演选择制作方向，Hand Drawn 试排角色，Make the Film 用于分镜设计。以自制提示生成水彩风格分层图集，再按透明轮廓和姿势整理成 WebP。未使用参考网页上的图片。
- `paint.py` 用 Claude Drawing 的 Watercolor 和 SunlitGreen 绘制地面及叶影。图已随源代码保存，普通构建无需安装绘画工具。重绘时将该技能的 lib 放入 PYTHONPATH，另需 NumPy 和 Pillow。
- 纸层折叠与风动沿用项目中已有的 Papercraft 运动实现。Three.js 负责相机、书页定位、接地阴影、取景、光色及交互。人物是有厚度边缘的分层插画，配合步态帧和肩、肘、腕的局部关节动作。远山和夜窗采用绘景。

## 声音

- 诗题及四句沿用本项目的 `../fields.mp3`。新录音文件 `tale.mp3` 是 Sound 合成的普通话讲解和阿禾的第一人称感想，非教师实录。鸟鸣、风、虫声、纤维及泥土声、水声和片尾短乐段由 Sound 生成，经剪辑混音。配乐仅随种瓜后段进入。
- `joy.mp3` 节选自 OBXJohn 的 [Child Laughing](https://freesound.org/people/OBXJohn/sounds/242932/)，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。从此前保留的 [ESC-50 单条音频](https://github.com/karolpiczak/ESC-50/blob/33c8ce9eb2cf0b1c2f8bcf322eb349b6be34dbb6/audio/5-242932-A-26.wav) 取 0.84 至 2.64 秒，做高通、首尾淡化、重采样与压缩，播放时取短段。感谢录音者，未获其背书。来源校验及数据集许可见[冬日篇说明](../ice/CREDITS.md)。
