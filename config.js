/* ============================================================
 * momo78 聚链主页 · 配置
 * ------------------------------------------------------------
 * 以后增删内容，优先在本机编辑台操作，导出配置后同步本文件。
 * 块类型 type：
 *   link    链接直达：title 标题 / url 跳转地址 / desc 备注 / icon 图标(emoji) / pin 置顶
 *   heading 组标题：title 小标题 / defaultCollapsed 默认收起
 *   divider 分割线：无额外字段
 *   text    文本块：text 一段文字（可换行）
 *   copy    可复制文本：title 说明 / text 要复制的内容
 *   banner  横幅图：image 封面图 / text 横幅上的文字
 *   qrcode  二维码：title 说明文字 / text 扫码跳转链接（留空 = 当前主页）
 * ============================================================ */

window.SITE_CONFIG = {
  profile: {
    name: "百宝箱",
    bio: "我的入口集合",
    avatar: "assets/avatar.jpg",
  },

  links: [
    { type: "heading", title: "中转站官网直达链接", defaultCollapsed: false },

    { type: "link", title: "nodex",       url: "https://nodexapi.it.com/sign-up?aff=89NV" },
    { type: "link", title: "keke克克",    url: "https://api.kekeaittt.com" },
    { type: "link", title: "刺猬",        url: "https://cc.cwapi.vip/sign-up?aff=plXK" },
    { type: "link", title: "Bazi",        url: "https://api.baziapi.xyz/?aff=jkjx" },
    { type: "link", title: "Nova",       url: "https://once.novai.su/sign-up?aff=wdDo" },
    { type: "link", title: "千岛",        url: "https://api2.qiandao.mom/sign-up?aff=tqaH" },
    { type: "link", title: "sikong",      url: "https://hk.bailan.love/sign-up?aff=MMBh" },
    { type: "link", title: "呆呆鸟",      url: "https://www.daibird.com/catalog" },
    { type: "link", title: "吾爱",        url: "https://api.wuai.pet/register?aff=dVVM" },
    { type: "link", title: "糖果铺",      url: "https://supercandy.love/sign-up?aff=WrRy" },
    { type: "link", title: "夹心栈",      url: "https://jiaxinzhan.cc/sign-up?aff=0en5" },
    { type: "link", title: "菠萝",        url: "https://mjj.boluoapi.cn/register?aff=SYvx" },
    { type: "link", title: "初雪",        url: "https://thefirstsnow.net/sign-up?", desc: "没开注册" },
    { type: "link", title: "一枝春",      url: "https://yizhichun.online/register?aff=5LJGNSLNPZV4" },
    { type: "link", title: "织云",        url: "https://zhiyunapi.cc/register?aff=vhkq" },
    { type: "link", title: "Passion",    url: "https://api.passionapi.com/register?aff=5RCAGYQT334V" },
    { type: "link", title: "小黑小白",    url: "https://www.heibaiwoof.com/sign-up?aff=9NFS" },
    { type: "link", title: "太阳花",       url: "https://api.sunflowerllm.com" },
    { type: "link", title: "我吃吃吃",    url: "https://wochichichi.com" },
    { type: "link", title: "芙卡卡",      url: "https://api.fuka.win" },
    { type: "link", title: "酒栈",        url: "https://api3.jiuzhan.top" },
    { type: "link", title: "橘子",        url: "http://23.144.4.209:3000" },
    { type: "link", title: "聚梦",        url: "https://api.jumengai.net/" },
    { type: "link", title: "妙妙屋",      url: "https://pro.mmw.ink/pricing" },
    { type: "link", title: "那就选我啊",  url: "https://az.zlapi.vip" },
    { type: "link", title: "Fucheers",    url: "https://www.fucheers.top" },
    { type: "link", title: "奇遇",        url: "https://love.qiyu221.com" },
    { type: "link", title: "小汐",        url: "https://faxiaoxi.yunimi.org/" },
    { type: "link", title: "大肘子",      url: "https://api.dzzi.ai" },
    { type: "link", title: "阿拉丁的神灯", url: "https://www.aladingapi.com" },
    { type: "link", title: "电子蝴蝶",    url: "https://api.ebutterfly.cc" },
    { type: "link", title: "奇异果",      url: "https://www.qiyiguo.uk" },
    { type: "link", title: "甜橙派",      url: "https://i.orangepie.org/" },
    { type: "link", title: "玖时",       url: "https://api.jiushi.xin/" },
    { type: "link", title: "16z",         url: "https://api16z.com" },
    { type: "link", title: "萨摩耶",      url: "https://samoyeye.com" },
    { type: "link", title: "信书",        url: "https://api.astroflowing.com/" },
    { type: "link", title: "秋刀鱼",      url: "http://179.255.137.96:30000/" },
    { type: "link", title: "空悲切",      url: "https://api.kbq.de5.net/" },
    { type: "link", title: "沉默",        url: "https://api.chenmoai.com" },
    { type: "link", title: "Dragon",      url: "https://api.dragonrajai.online" },
    { type: "link", title: "ekan8",       url: "https://api.ekanw.com" },
    { type: "link", title: "橘子汽水",    url: "https://juziqishui.org" },
    { type: "link", title: "舒芙蕾",      url: "https://shufulei.org/" },
    { type: "link", title: "熊猫 520",    url: "https://api520.pro" },
    { type: "link", title: "熊猫 521",    url: "https://api521.pro" },
    { type: "link", title: "熊猫 522",    url: "https://api522.pro" },
    { type: "link", title: "芋头饭",      url: "https://api2.yutou.fun/" },
    { type: "link", title: "新希望",      url: "https://www.xinxiwang.org" },
    { type: "link", title: "Youkies",     url: "https://newapi.youkies.space/dashboard" },
    { type: "link", title: "星期五",      url: "https://cn.fri5.top/" },
    { type: "link", title: "DVA",          url: "https://dva.mo.cn/" },
    { type: "link", title: "艾莉丝",      url: "https://api.ailisi.uk/" },
    { type: "link", title: "即享",        url: "https://cn.jixiangai.xyz/" },
    { type: "link", title: "狸猫",        url: "https://limao-api.com/" },
    { type: "link", title: "爱站",        url: "https://loveapi.fun/" },
    { type: "link", title: "咱喵",        url: "https://ai.zmeowo.com/" },
    { type: "link", title: "悦阁",        url: "https://cn.yuego.top/" },
    { type: "link", title: "星河",        url: "https://ai.xingheai.cc/" },
    { type: "link", title: "STA1N",       url: "https://sta1n.ai/wallet" },
    { type: "link", title: "月栖",        url: "https://api.yueqiai.top/" },
    { type: "link", title: "语渡",        url: "https://yuduapi.pro/sign-up?aff=5u78" },
  ],
};
