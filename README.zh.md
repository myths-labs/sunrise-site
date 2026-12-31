# sunrise-site

[English](README.md) · **中文**

一个从头到尾只有一个镜头的个人网站。往下滑，镜头贴着湖面一站一站飞过去，天从深夜走到早上。填一张关于你自己的表，贴给 AI，它就照这里的样板做出你的网站。

![往下滑，天就亮了](cover.jpg)

by JC · 看成品：[jc.mythslabs.ai](https://jc.mythslabs.ai) · [X](https://x.com/SunshiningDay)

jc.mythslabs.ai 上的角色来自 [Prometheus](https://prometheus.mythslabs.ai)。

## 案例：jc.mythslabs.ai

点一下就播，39 秒，有声音，旁白是英文。

https://github.com/user-attachments/assets/11a6de5e-00e0-4745-9f02-b3d57625e342

视频放不出来？[去网站看](https://jc.mythslabs.ai)，自己往下滑试试。

<table>
<tbody><tr>
<td width="50%"><img src="images/case-1.jpg" alt="太阳从玻璃圆环里升起"><br>第 4 站，天刚亮。太阳从玻璃圆环里升起来，镜头从圆环中间穿过去。</td>
<td width="50%"><img src="images/case-2.jpg" alt="日出时分的 500K"><br>第 5 站，日出。500K 横跨整个画面，镜头升高，从字的上方越过去。</td>
</tr></tbody>
<tbody><tr>
<td width="50%"><img src="images/case-3.jpg" alt="Impakt 的吉祥物 Kaikai 在字标旁边挥手"><br>第 6 站，早上。Impakt 的吉祥物 Kaikai 在挥手，镜头从 Kaikai 和字标中间穿过去。</td>
<td width="50%"><img src="images/case-4.jpg" alt="白天的 Prometheus 火焰和角色"><br>第 8 站，白天。玻璃火焰旁边站着一群角色，镜头从最左边的角色身旁掠过去。</td>
</tr></tbody>
</table>

水面上的人物是另外做的图，样板里带的是代码画的小人。想换成自己的人物，做法在 `ART-PROMPTS.md` 里。

<details>
<summary><b>填表示范，用的是 JC 的网站</b>（点开看）</summary>

<br>

表是网站做好以后整理出来的，下面拿网站上的公开文字填了一遍，邮箱没有放出来。网站一共 9 站，比表里建议的多一站。

```
关于我
名字：Jeremy Chou
开场玻璃字用的缩写：JC
我做什么，一句话：Myths Labs 创始人兼 CEO
看完以后希望他做的一件事：写信给我
那颗按钮通到哪里：写信给我（这里填你的邮箱）

我的几站
  第 2 站
  大玻璃字：3M
  我的身份和年份：Synereo 大中华区总裁，2018
  标题：WildSpark 累计做到 300 万用户。
  一个撑得住它的事实：WildSpark 是 Synereo（后改名 HyperSpace）的第一个应用。

  第 3 站
  大玻璃字：1M+
  我的身份和年份：顾问，2018 到 2019
  标题：HyperSpace 累计 100 多万用户。
  一个撑得住它的事实：公司 2018 年底改名 HyperSpace，第二个应用也用了这个名字。

  第 4 站
  大玻璃字：零度的标志，一个大圆环加一个红色小圆环
  我的身份和年份：CGO & CSO，2020 到 2022
  标题：我是零度新能源科技的前联合创始人，公司估值超 10 亿人民币。
  一个撑得住它的事实：我们为景区设计无人驾驶的小型电动智能游艇，首艘样船交付前就签约 10 多个 5A 景区。

  第 5 站
  大玻璃字：500K
  我的身份和年份：亚太区总监，2020 到 2023
  标题：Chains.com 上线第三个月，用户突破 50 万。
  一个撑得住它的事实：2022 年上线前，等候名单已有 20 多万人，用户遍布全球。

  第 6 站
  大玻璃字：Impakt 的字标
  我的身份和年份：合伙人，现在
  标题：Impakt 是 AI 运动健康教练平台。
  一个撑得住它的事实：V1.0 正式版 2026 年 10 月上线。11 月，公司登上湖南卫视和芒果 TV 的《闪光的创始人》第三季。
  链接：https://www.impakt.com

  第 7 站
  大玻璃字：MUSE 的标志
  我的身份和年份：作者，已开源
  标题：MUSE 让多个 AI 编程代理配合着干活。
  一个撑得住它的事实：角色、记忆和技能都写在 Markdown 文件里。
  链接：https://github.com/myths-labs/muse

  第 8 站
  大玻璃字：Prometheus 的火焰
  我的身份和年份：创始人兼 CEO，现在，全职
  标题：Prometheus 给任何 AI 一个能看、能动、能说话的身体。
  一个撑得住它的事实：OpenClaw 创始人亲自把我们的插件合并进了官方社区插件列表。
  链接：https://prometheus.mythslabs.ai

故事的转折在第几站：4

画面
地点：平静的水面，对岸是一座城
第一站和最后一站各是什么时候：深夜到大白天
三个颜色：冰白、奶油金、薄荷青
字体：Figtree
画面里站着谁：Prometheus 的角色，第 6 站是 Impakt 的吉祥物 Kaikai

其他
语言：English，中文
页面上还要放的链接：https://www.linkedin.com/in/jeremyhmchou  https://github.com/myths-labs
要不要音乐：要
网站以后的网址：https://jc.mythslabs.ai
```

</details>

## 做一个你自己的

需要 Claude Code、Cursor 或 Codex 其中一个，不用会写代码。

1. 在这个页面上点绿色的 **Code** 按钮，选 **Download ZIP**，下载后解压。
2. 用你的 AI 工具打开解压出来的文件夹，要打开能直接看到 `PROMPT.zh.md` 的那一层。
3. 打开 **`PROMPT.zh.md`**，填**顶上的表**，写你是谁、想讲的五到八站、最后那颗按钮通到哪里，还没想好的先空着。上面的案例里有一份填好的可以参考。
4. 把**整个文件**复制，**贴进 AI 的对话框**发出去。它会先给你看计划，再给你看一版粗样，你点头它才往下做。

没有图片也能开始，天空、湖面和一个小人都是代码画的。有图片就在第 4 步之前新建一个 `art/` 文件夹放进去。

想先看看样板长什么样，就在对话框里打这句话：`把 starter/ 跑起来，在我的浏览器里打开`

## 先知道这几件事

- 玻璃字只能用英文字母和数字，最多六个左右，中文名字可以用拼音缩写。旁边的文字用什么语言都行。
- AI 要在浏览器里检查自己做的东西，中途可能会请你同意装一个工具，比如 Playwright。
- 画面不动时看看网址，末尾有 `?still` 就删掉它，再刷新。
- 样板从 jsDelivr 加载 three.js 和两款字体，这个地址在中国大陆不一定连得上。访客主要在大陆的话，在表里写明，AI 会把这些文件放进你的网站里。
- 做好的网站在 `site/` 文件夹里，都是静态文件，放到哪家托管都可以，发布也能让 AI 帮你做。

## 文件夹里有什么

- `PROMPT.zh.md` 和 `PROMPT.md` 是提示词，你填好再贴给 AI，中文英文各一份，用其中一份就行
- `starter/` 给 AI 用，是能直接跑的小样板，有四站、玻璃字、水面、画出来的天空和两种语言
- `HOW-IT-WORKS.md` 给 AI 读，讲每个部分怎么做，带数值和踩过的坑
- `ART-PROMPTS.md` 你和 AI 都用得上，是做自己的人物、背景和短片的提示词
- `CHECKLIST.md` 给 AI 读，讲做完以后怎么检查

`HOW-IT-WORKS.md`、`CHECKLIST.md` 和 `starter/` 里的说明是写给 AI 读的，你不看也能做完。这几份和 `ART-PROMPTS.md` 都只有英文版。

## 许可

教程和样板代码用 [MIT 许可](LICENSE)，随便用、随便改，保留许可文本就行。jc.mythslabs.ai 上的角色、音乐和 logo 不在许可范围内，请不要照搬。封面、案例的图（`cover.jpg`、`images/`）和视频只作展示，里面的角色、logo、音乐和旁白也不在 MIT 里。

样板会从 CDN 加载几样别人的东西，各有各的许可：[three.js](https://github.com/mrdoob/three.js) 是 MIT，[Figtree](https://github.com/erikdkennedy/figtree) 是 SIL Open Font License 1.1，玻璃字用的 Helvetiker 随 three.js 一起提供，是 MgOpen 许可。把这些文件放进自己的网站时，许可文本也要一起放。
