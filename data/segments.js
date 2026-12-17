/* 20 个细分市场：转录自用户 Grok 对话「闲鱼品类市场调研与细分机会」。对话里的证据链接只显示为「goofish.com/item」，完整网址没有保存下来，所以每条可打开的链接数都是 0。 */
var SEGMENTS = [{"id":"S01","name":"便携 OLED / 4K 屏（15–16 寸）","cat":"显示器","price":"650–2200","wants":"150–600+","signals":["wants","credit"],"note":"有 1 条「已下架」页面带 774 人想要历史；已下架不等于成交","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S02","name":"电竞高刷显示器（27 寸 2K/4K 144Hz+）","cat":"显示器","price":"200–1500","wants":"20–140+","signals":["wants","status","claim"],"note":"有「卖掉了」标识；有卖家自称已卖 15000+ 台、运营 8 年（卖家宣称）","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S03","name":"二手 27 寸 4K 办公 / 设计显示器","cat":"显示器","price":"500–800","wants":"中等（未给数字）","signals":["wants"],"note":"以「功能完好无维修」描述为主","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S04","name":"华为 MatePad Mini 系列平板","cat":"平板电脑","price":"1400–2800","wants":"200–7000+","signals":["wants","status"],"note":"多条持续挂牌，有已售","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S05","name":"中端二手 iPad（Air / Pro 中低配、WiFi 版）","cat":"平板电脑","price":"300–4000","wants":"100–2000+","signals":["wants","credit"],"note":"价格跨度太大，型号未拆开","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S06","name":"蓝牙耳机单耳 / 充电仓补配","cat":"数码配件","price":"18–50","wants":"400–4000+（单条 4392）","signals":["wants","credit"],"note":"对话判断为补配专业卖家持续经营","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S07","name":"固态硬盘（拆机 NVMe / 二手）","cat":"数码配件","price":"100–700","wants":"100–1000+","signals":["wants"],"note":"拆机件，寿命信息未记录","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S08","name":"二手游戏本 / 笔记本清仓","cat":"其他数码（超出首批品类）","price":"1500–7000","wants":"50–400+","signals":["wants","status"],"note":"不在用户指定的 7 个首批品类里","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S09","name":"二手办公家具（前台 / 会议桌 / 批量）","cat":"家具","price":"200–300+","wants":"100+","signals":["wants"],"note":"同城自提为主","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S10","name":"二手打印机及耗材配件","cat":"办公用品","price":"80–500","wants":"中等（未给数字）","signals":["wants"],"note":"配件（转印带、清洁辊）有专业卖家","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S11","name":"桌面 / 便携音响（摆摊 / 活动用）","cat":"摆摊设备","price":"100–400","wants":"20–400","signals":["wants"],"note":"可自提","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S12","name":"AI 修图 / 会员服务（卡密）","cat":"设计服务","price":"23–500+","wants":"较少（未给数字）","signals":[],"note":"卡密 / 会员类可能触及平台规则，需先查规则","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S13","name":"板绘 / 绘画教学服务","cat":"设计服务","price":"600–800","wants":"未给","signals":[],"note":"录播 + 直播形式","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S14","name":"二手内存条（DDR4 / DDR5）","cat":"数码配件","price":"80–1200","wants":"50–1000+","signals":["wants"],"note":"拆机件为主","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S15","name":"手机屏幕总成 / 配件批发","cat":"数码配件","price":"20–400","wants":"100–300+","signals":["wants","credit"],"note":"信用极好的专业卖家","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S16","name":"便携屏 DIY / 工厂直发","cat":"显示器","price":"188–1000","wants":"「历史高想要」（未给数字）","signals":["wants"],"note":"与 S01 高度重叠","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S17","name":"二手办公主机整机（含显示器套装）","cat":"办公用品","price":"900–4000","wants":"中等（未给数字）","signals":["wants"],"note":"公司清仓、自提常见","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S18","name":"高刷便携屏（Switch / PS5 用）","cat":"显示器","price":"800–1800","wants":"150+","signals":["wants"],"note":"与 S01、S16 重叠","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S19","name":"二手 A3 打印机 / 复印一体机","cat":"办公用品","price":"200–500","wants":"未给","signals":["credit"],"note":"公司倒闭处理常见","links":0,"src":"来源：用户 Grok 对话，未独立核验"},
{"id":"S20","name":"摆摊音响 + 折叠桌组合","cat":"摆摊设备","price":"未给","wants":"未给","signals":[],"note":"对话自己承认证据密度低","links":0,"src":"来源：用户 Grok 对话，未独立核验"}];
if (typeof window !== 'undefined') window.SEGMENTS = SEGMENTS;
if (typeof module !== 'undefined') module.exports = SEGMENTS;
