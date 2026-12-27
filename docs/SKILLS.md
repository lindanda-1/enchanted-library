# 拾光书桌的创意导演

创意导演是本项目动画制作的默认开发入口。书桌项目负责教材、教学意图和交互，用户的技能库负责调度规则与创作工具。网页运行时不读取 GitHub，也不调用 Blender。

## 在新的工作区准备技能库

从本项目根目录操作。已有兼容检出时直接使用，其他路径可通过 `AI_SKILLS_LAB` 指定。仅在相邻目录不存在时新建。保留技能库与产品库各自的历史。

```sh
git clone --single-branch --branch import/creative-skills-batch-01 https://github.com/lindanda-1/AI-Skills-Lab.git ../AI-Skills-Lab
git -C ../AI-Skills-Lab switch --detach fcdcbb9d9393315055c270b949a38ce54af40c80
```

项目 `AGENTS.md` 和 `.agents/skills/creative-director/SKILL.md` 引导 Codex 理解意图。项目命令只调用该版的候选检查器及依赖检查，不执行未知渲染脚本。技能库更新后可在另一份检出上复核变更，再更新固定提交和脚本摘要。

```sh
python3 tools/creative.py '把祖父的园子里的追蝴蝶做成橡皮泥定格动画'
python3 tools/creative.py '让门前一条老街从立体书里弹出来'
```

只给出情感时，先结合课文提出适当的表现形式，再复核技能。例如，孩子在园子里自由地追逐蝴蝶，适合做一只能被孩子引导的立体小蝴蝶。可在语义复核后使用 `--select blender-claymation`。识别候选不等于生成作品。

## 单独验证园子里的蝴蝶

使用新输出目录和个人 V4.2.3 单文件副本。示例中 `../trial` 为仓库外的个人目录。Blender 4.3.2 使用技能库自身的 CPU 兼容入口。渲染仅用于检查造型，书中使用实际三维网格和 48 组姿态，以 12 帧每秒循环。

```sh
mkdir -p ../trial
blender -b --factory-startup --python-exit-code 1 -P ../AI-Skills-Lab/tools/clay_cpu.py -- "$PWD/tools/skill_trial/butterfly.py" --still 6 --out ../trial/render --res 768 432 --samples 8
python3 tools/skill_trial/in_book.py ../personal.html ../trial/render/butterfly.json ../trial/garden.html
```

运行个人试验副本，点「走进园子」和「自己探索」，选择「追一只蝴蝶」，拖动滑块或轻点画面。检查蝴蝶振翅、位置和视角变化，收回后检查页码。模型沿用页面材质和顶点色，未在浏览器复刻 Cycles 的灯光和材质。试验只添加这一只黏土蝴蝶，其余角色和交互沿用原课。预览截图、试验过程文件和私人阅读器均不进源码仓库。V4.2.5 将该试验的原创蝴蝶网格及动作保存为 `reader/v4/unit/butterfly.json`，用于本课的按需加载。原文中孩子放下黄瓜去追的是蜻蜓，精读版把两种昆虫分开呈现。
