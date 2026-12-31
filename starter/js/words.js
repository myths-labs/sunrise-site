/* The first language stands in index.html, so that the page reads without a script. The second one stands here, under the same keys and under its two letters (zh, en, ja ...).
   To begin with Chinese: write the Chinese into index.html, set <html lang="zh-CN">, put the English here as en: { lang: 'en', switch: '中文', ... }. Only one language: export default {}; */
export default {
  zh: {
    lang: 'zh-CN', switch: 'English', title: '你的名字', skip: '直接看联系方式', nav1: '经历', nav2: '转折', nav3: '联系',
    '0.role': '一句话说清你做什么', '0.h': '你的名字', '0.p': '再写一句，让人想继续往下看。', '0.cue': '往下滑，跟着光走',
    '1.role': '你的角色', '1.year': '2019', '1.h': '第一件值得记住的事。', '1.p': '用一句短话作证明。',
    '2.role': '你的角色', '2.year': '2022', '2.h': '一切改变的那一天。', '2.p': '镜头会从圆环里穿过去，天在这里亮起来。',
    '3.role': '你的角色', '3.year': '现在', '3.h': '你现在在做什么。', '3.p': '第一幕在白天重演，最后留一件事给人做。', '3.go': '写信给我',
  },
};
