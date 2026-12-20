# 课本素材索引

[原始显微照片和录像](originals/)保留原文件名，点下表作品名可查看作者和许可。网页与离线课本使用同一批素材。录像去掉音轨，按下表时间节选并缩放、转码为 H.264。短片和书上的截帧沿用原片许可。眼虫和绿草履虫在第三课与第六课复用。

| 样本 | 原作与作者 | 许可 | 课本用片 |
| --- | --- | --- | --- |
| 绿草履虫 | [Paramecium bursaria](https://commons.wikimedia.org/wiki/File:Paramecium_bursaria.ogv) · Deuterostome，2013 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [00:02–00:22](../docs/par.mp4) |
| 眼虫 | [Euglena metaboly and swimming movement](https://commons.wikimedia.org/wiki/File:Euglena_metaboly_and_swimming_movement.ogv) · Deuterostome，2012 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [00:12–00:33](../docs/eug.mp4) |
| 细菌群体 | [Collective Motion of Spherical Bacteria，Movie S1](https://commons.wikimedia.org/wiki/File:Collective-Motion-of-Spherical-Bacteria-pone.0083760.s003.ogv) · Rabani A, Ariel G, Be’er A，[PLOS ONE，2013](https://doi.org/10.1371/journal.pone.0083760) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [9.52 秒](../docs/bac.mp4) |
| 洋葱表皮 | [Cytoplasmic streaming](https://commons.wikimedia.org/wiki/File:Cytoplasmic_streaming.webm) · Heiti Paves，2012 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [00:06–00:30](../docs/onion.mp4) |

| 照片 | 来源 | 许可与处理 |
| --- | --- | --- |
| 红洋葱表皮 | [Adrian J. Hunter，2014](https://commons.wikimedia.org/wiki/File:Cells_from_a_red_onion_epidermal_peel.tif) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) · [转码照片](images/onion-cells.jpg)与教学标注沿用原许可，标尺全长 200 微米 |
| 小白菜气孔 | [Charles Tschirhart](https://commons.wikimedia.org/wiki/File:Stoma_with_Accompanying_Guard_Cells.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| 血细胞着色电镜照片 | [NCI-Frederick 电子显微镜中心](https://commons.wikimedia.org/wiki/File:Red_White_Blood_cells.jpg) | 公有领域 |

[插图和图片](images/)还包括窗台书桌场景、显微镜插图和四张录像预览图。三维模型、气体流动、游动路线与模拟光学效果用于课堂演示。不同样本的画面比例、颜色和速度不用于定量比较。

Three.js 的许可单列在 [THREE-LICENSE.txt](../vendor/THREE-LICENSE.txt)。上述各项许可适用于对应素材。

如需重新转码，安装带 libx264 的 FFmpeg，在项目根目录运行 `sh tools/encode.sh`。新片段保存在 encoded 目录，不覆盖原有文件。
