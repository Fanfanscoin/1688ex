const fs = require('node:fs');
const path = require('node:path');
const sites = require('../industry-sites/data');
const locales = require('./locales');
const focusGuides = require('./focus-guides');
const about = require('./about');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'dist');
const base = 'https://www.1688ex.com';
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const url = pathname => base + pathname;
const person = code => ({'@context':'https://schema.org','@type':'Person',name:'张富强',alternateName:'Zhang Fuqiang',url:url(`/${code}/about/`),sameAs:[about.baike]});
const personRef = code => ({'@type':'Person',name:'张富强',url:url(`/${code}/about/`)});
const write = (pathname, content) => {
  const target = path.join(out, pathname.replace(/^\//, ''));
  fs.mkdirSync(path.dirname(target), {recursive:true});
  fs.writeFileSync(target, content, 'utf8');
};
const indexable = [];
const languageOptions = [{code:'zh-hans',htmlLang:'zh-Hans',ogLocale:'zh_CN',label:'简体中文',nav:['首页','服务与交付','实施方法','行业研究','案例'],cta:'整理建站需求',top:'张富强 · SEO 与 GEO 网站研究和建设',footer:'围绕客户关心的问题，建设找得到、看得懂的网站。',common:{home:'首页'}},...locales];
const localeOf = pathname => languageOptions.find(locale => pathname.startsWith(`/${locale.code}/`)) || languageOptions[0];
const counterpart = (pathname,code) => pathname.replace(/^\/[a-z-]+\//,`/${code}/`);

function head({title, description, pathname, schema, index = true}) {
  const canonical = url(pathname);
  const locale = localeOf(pathname);
  if (index) indexable.push(pathname);
  const alternates = index ? languageOptions.map(item=>`<link rel="alternate" hreflang="${item.htmlLang}" href="${url(counterpart(pathname,item.code))}">`).join('\n') : '';
  return `<!doctype html>\n<html lang="${locale.htmlLang}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="description" content="${esc(description)}">\n<meta name="robots" content="${index ? 'index, follow' : 'noindex, follow'}">\n<link rel="canonical" href="${canonical}">\n<link rel="icon" type="image/png" href="/favicon.png">\n${alternates}\n<meta property="og:type" content="website">\n<meta property="og:locale" content="${locale.ogLocale}">\n<meta property="og:site_name" content="张富强 Zhang Fuqiang">\n<meta property="og:title" content="${esc(title)}">\n<meta property="og:description" content="${esc(description)}">\n<meta property="og:url" content="${canonical}">\n<title>${esc(title)}</title>\n<link rel="stylesheet" href="/assets/site.css">\n${schema ? `<script type="application/ld+json">${json(schema)}</script>` : ''}\n</head>\n<body>\n`;
}
function header(active,pathname='/zh-hans/') {
  const locale = localeOf(pathname);
  const prefix = `/${locale.code}/`;
  const nav = [[prefix,locale.nav[0]],[prefix+'services/',locale.nav[1]],[prefix+'method/',locale.nav[2]],[prefix+'industries/',locale.nav[3]],[prefix+'cases/psmt5/',locale.nav[4]]];
  const languageMenu = `<details class="language-switch"><summary aria-label="Language / ${esc(locale.label)}">🌐 ${esc(locale.label)} <span aria-hidden="true">⌄</span></summary><div class="language-menu">${languageOptions.map(item=>`<a href="${counterpart(pathname,item.code)}" hreflang="${item.htmlLang}" lang="${item.htmlLang}"${item.code===locale.code?' aria-current="page"':''}>${esc(item.label)}</a>`).join('')}</div></details>`;
  return `<div class="top"><div class="wrap"><span>${esc(locale.top)}</span><a href="${prefix}about/">${esc(about[locale.code].label)} ↗</a></div></div><header class="head"><div class="wrap head-inner"><a class="brand" href="${prefix}"><b>张</b><span>${esc(about[locale.code].name)}<small>SEO × GEO</small></span></a><nav class="nav" aria-label="Navigation">${nav.map(([href,label])=>`<a href="${href}"${active===href?' aria-current="page"':''}>${esc(label)}</a>`).join('')}</nav>${languageMenu}<a class="header-cta" href="${prefix}project-brief/">${esc(locale.cta)} ↗</a></div></header>`;
}
function footer(pathname='/zh-hans/') {
  const locale = localeOf(pathname);
  const prefix = `/${locale.code}/`;
  return `<footer class="footer"><div class="wrap"><div class="footer-grid"><div><a class="brand" href="${prefix}"><b>张</b><span>${esc(about[locale.code].name)}<small>SEO × GEO</small></span></a><p>${esc(locale.footer)}</p></div><div><h3>${esc(locale.nav[1])}</h3><a href="${prefix}services/">${esc(locale.nav[1])}</a><a href="${prefix}method/">${esc(locale.nav[2])}</a><a href="${prefix}project-brief/">${esc(locale.cta)}</a></div><div><h3>${esc(locale.nav[3])}</h3><a href="${prefix}industries/">${esc(locale.nav[3])}</a><a href="${prefix}cases/psmt5/">${esc(locale.nav[4])}</a><a href="${prefix}about/">${esc(about[locale.code].label)}</a></div></div><div class="footer-bottom">© 2026 张富强 Zhang Fuqiang</div></div></footer>\n</body>\n</html>\n`;
}
function crumbs(items) {
  return `<div class="crumbs"><a href="/zh-hans/">首页</a>${items.map(([label,href])=>` / ${href?`<a href="${href}">${esc(label)}</a>`:esc(label)}`).join('')}</div>`;
}
function breadcrumbSchema(items) {
  return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{ '@type':'ListItem',position:1,name:'首页',item:url('/zh-hans/')},...items.map(([name,pathname],i)=>({'@type':'ListItem',position:i+2,name,item:url(pathname)}))]};
}
function page({pathname,title,description,active,hero,body,schema}) {
  write(pathname+'index.html', head({title,description,pathname,schema})+header(active,pathname)+hero+body+footer(pathname));
}
function card(href,tag,title,text,label='阅读研究 ↗') {
  return `<article class="card"><span class="tag">${esc(tag)}</span><h3>${esc(title)}</h3><p>${esc(text)}</p><a href="${href}">${label}</a></article>`;
}

fs.rmSync(out, {recursive:true,force:true});
fs.mkdirSync(out, {recursive:true});
fs.mkdirSync(path.join(out,'assets'), {recursive:true});
fs.copyFileSync(path.join(__dirname,'site.css'), path.join(out,'assets','site.css'));
fs.copyFileSync(path.join(__dirname,'favicon.png'), path.join(out,'favicon.png'));
fs.copyFileSync(path.join(root,'google0c8d0b72eccec37c.html'), path.join(out,'google0c8d0b72eccec37c.html'));

const researchPath = slug => `/zh-hans/industries/${slug}/`;
const researchCards = sites.map(site=>card(researchPath(site.slug),site.subtitle,site.guideTitle,site.guideIntro)).join('') + card(researchPath('online-education'),'在线教育','零基础学数据分析：怎样判断学习路径是否适合？','从公开练习、时间安排和课程边界检查一个在线学习站。');
page({pathname:'/zh-hans/',title:'张富强 SEO 与 GEO｜多语言行业网站研究',description:'张富强以个人品牌分享 SEO 与 GEO 网站方法：从访客问题、行业页面到磐石量化品牌搜索案例。',active:'/zh-hans/',schema:person('zh-hans'),
  hero:`<main><section class="hero"><div class="wrap grid"><div><span class="eyebrow">张富强 · SEO × GEO</span><h1>张富强：让客户找得到，也看得懂你的网站。</h1><p>从搜索可访问性、访客问题和可核实的资料出发，规划行业网站。页面讲清楚，搜索与 AI 回答里的观察也分开记录。</p><div class="actions"><a class="button" href="/zh-hans/services/">了解交付内容 ↗</a><a class="button light" href="/zh-hans/about/">关于张富强</a></div></div><div class="hero-card"><strong>一个页面，先回答三件事</strong><p>谁会来：读者、市场和当前任务</p><p>凭什么信：产品资料、过程和来源</p><p>下一步做什么：比较、试用或咨询</p></div></div></section>`,
  body:`<section class="section"><div class="wrap"><span class="eyebrow">工作顺序</span><h2>先解决可访问和可信的问题。</h2><div class="grid-3">${card('/zh-hans/method/','01 / 技术基础','页面能否直接访问','独立 URL、正文 HTML、内部链接、移动端和索引规则先检查。','查看方法 ↗')}${card('/zh-hans/services/','02 / 内容建设','回答客户真正的问题','把适用条件、资料来源、比较依据和限制写在同一页。','查看交付 ↗')}${card('/zh-hans/cases/psmt5/','03 / 结果核对','区分展示与成效','磐石量化案例展示 Google、百度搜索截图及品牌官网信息。','查看案例 ↗')}</div></div></section><section class="section alt"><div class="wrap"><span class="eyebrow">行业入口</span><h2>从具体行业的访客任务出发。</h2><p class="section-intro">从外贸采购、亲子旅行到儿童就诊，看看不同访客怎样寻找答案、比较选择。</p><div class="grid-3">${researchCards}</div></div></section><section class="section"><div class="wrap"><div class="cta"><div><strong>准备建设或改造网站？</strong><p>先写下目标市场、客户问题和手中可公开的资料，形成一份可讨论的项目需求单。</p></div><a class="button" href="/zh-hans/project-brief/">整理项目需求 ↗</a></div></div></section></main>`});

page({pathname:'/zh-hans/services/',title:'SEO 与 GEO 网站规划服务：交付内容和合作条件｜张富强',description:'了解张富强如何规划可访问的行业页面、整理真实资料、制作多语种内容并记录搜索与 AI 回答中的品牌可见性。',active:'/zh-hans/services/',schema:breadcrumbSchema([['服务与交付','/zh-hans/services/']]),
  hero:`<main><div class="page-head"><div class="wrap">${crumbs([['服务与交付']])}<span class="eyebrow">服务与交付</span><h1>把网站做成能回答问题的页面组。</h1><p>适合已有产品或服务资料、希望明确搜索入口和咨询路径的团队。交付范围需按实际项目确认，下面是张富强的工作方法。</p></div></div>`,
  body:`<section class="section"><div class="wrap content-layout"><article class="prose"><h2>第一步：确认事实和访客</h2><p>先核对企业主体、服务地区、产品或服务范围、可公开的证据和负责审核的人。再收集销售、客服和真实用户反复提出的问题。没有依据的价格、资质和客户评价不会写入页面。</p><h2>第二步：规划可被找到的页面</h2><p>按用户任务分配首页、服务页、行业页、问题页、案例页和联系入口。每个公开页面使用可直接访问的网址与 HTML 正文，设置独立标题、描述、内部链接、规范网址和站点地图。相同意图的关键词合并处理，不批量制造只换地名的页面。</p><h2>第三步：把答案写完整</h2><p>页面开头直接回答核心问题，再补适用条件、步骤、比较依据、常见例外和资料来源。涉及医疗、法律、金融或具体产品参数时，需由实际主体和有资格的负责人审核。</p><h2>第四步：按证据复盘</h2><p>分别记录收录、搜索展示、点击、咨询，以及 AI 回答里的品牌提及和引用页面。每次记录保留查询词、平台、日期、地区与设备；不能用单张截图代替长期趋势或成交数据。</p><div class="answer"><strong>多语言怎么做？</strong><p>本站提供简体中文、繁体中文、英文、德语、日语、泰语和巴西葡萄牙语版本。可从页面顶部切换语言，浏览对应主题。</p></div><p><a href="/zh-hans/project-brief/">先整理你的项目资料和目标 ↗</a></p></article><aside class="side"><strong>先看具体示范</strong><a href="/zh-hans/industries/">九个行业研究</a><a href="/zh-hans/cases/psmt5/">磐石量化证据案例</a><a href="/demos/">九个交互样板站</a></aside></div></section></main>`});

page({pathname:'/zh-hans/method/',title:'企业网站 SEO 与 GEO 实施方法｜张富强',description:'先检查抓取与索引，再按真实问题建设内容，最后分开记录搜索表现与 AI 回答中的提及、引用和业务结果。',active:'/zh-hans/method/',schema:breadcrumbSchema([['实施方法','/zh-hans/method/']]),
  hero:`<main><div class="page-head"><div class="wrap">${crumbs([['实施方法']])}<span class="eyebrow">实施方法</span><h1>SEO 与 GEO，从同一份事实开始。</h1><p>搜索引擎与 AI 回答都需要能访问、能理解、能核实的内容。以下顺序用来安排实际工作，也用来避免把一次展示误读为长期效果。</p></div></div>`,
  body:`<section class="section"><div class="wrap content-layout"><article class="prose"><div class="answer"><strong>先给出答案</strong><p>公开页面要有稳定网址和可读取的正文；内容要说明对象、条件、证据和下一步。AI 平台是否提及品牌需另行观察，无法仅靠增加标记保证。</p></div><h2>一、技术检查</h2><ol class="steps"><li><strong>确认可访问</strong>无登录状态也能直接打开页面；错误 URL 返回真正的 404。</li><li><strong>确认可索引</strong>检查 robots、页面 robots 指令、规范网址和站点地图是否一致。</li><li><strong>确认站内路径</strong>首页、分类页和正文之间有普通 HTML 链接；移动端可阅读、可操作。</li></ol><h2>二、问题与内容</h2><p>把用户原话、目标语言、搜索结果页面类型和可用的一手资料放在一张选题表中。每页只承担清楚的访客任务，标题准确描述内容。内容先答问题，再说明流程、成本、限制和例外。</p><h2>三、可信与结构</h2><p>标明品牌主体、编辑或审核责任、资料来源和适用日期。结构化数据只描述页面实际可见的内容；没有真实医院、律师、课程、商品或评价，就不标注相应实体和评分。</p><h2>四、分别测量</h2><p>用站长平台观察索引、展示和点击；用分析工具观察实际访问与合格咨询。AI 回答记录提问原文、回答全文、引用来源、平台和地区。把这些指标分开，才能判断页面是“被看到”还是“带来业务”。</p><h2>五、持续更新</h2><p>产品、收费、资格、规则和行业资料发生变化时，由资料负责人更新并复核。每次显著改动记录日期与版本；过时或重复页面合并、重定向或下线。</p><p><a href="/zh-hans/industries/">看九个行业怎样应用这套方法 ↗</a></p></article><aside class="side"><strong>相关页面</strong><a href="/zh-hans/services/">服务与交付</a><a href="/zh-hans/industries/">行业研究</a><a href="/zh-hans/cases/psmt5/">真实证据案例</a></aside></div></section></main>`});

page({pathname:'/zh-hans/industries/',title:'九个行业网站 SEO 与 GEO 研究｜张富强',description:'查看外贸螺栓、旅游、儿童医院、在线教育、法律、化妆学校、工程机械、进销存及磐石量化的网站访客问题和页面规划。',active:'/zh-hans/industries/',schema:breadcrumbSchema([['行业研究','/zh-hans/industries/']]),
  hero:`<main><div class="page-head"><div class="wrap">${crumbs([['行业研究']])}<span class="eyebrow">行业研究</span><h1>九个行业，先看访客要完成什么。</h1><p>每个方向从一个具体问题进入，再用互动页面体验信息如何组织。</p></div></div>`,
  body:`<section class="section"><div class="wrap"><div class="grid-3">${researchCards}</div><div class="notice">儿童医院与法律内容只用于网站信息架构研究；没有实际机构授权和专业审核时，不提供诊断、法律意见或预约。</div><p><a href="/demos/">也可以直接浏览九个交互样板站 ↗</a></p></div></section></main>`});

const online = {
  slug:'online-education',name:'在线教育',subtitle:'数据分析入门学习路径',guideTitle:'零基础学数据分析，怎样判断在线课程是否适合？',guideIntro:'先试一节公开练习，再核对课程目标、每周投入、教师服务和费用边界。',
  notice:'这是张富强的在线教育网站研究，不代表已有招生机构或收费课程。',
  sections:[
    {heading:'先完成一次公开练习',lead:'用真实练习判断课程能否讲清你需要的内容，比只看宣传片更有用。',bullets:['确认练习适合自己的基础。','看能否独立完成并得到解释。','记录自己卡住的具体步骤。']},
    {heading:'核对课程和服务范围',lead:'同样写着“四周”，教学内容、实操时间和辅导安排可能完全不同。',bullets:['核对大纲、课时与练习反馈方式。','了解实际授课教师和答疑安排。','区分公开样板与真实机构承诺。']},
    {heading:'报名之前看清费用与退费',lead:'决定购买前应得到现行合同、完整费用、缺课及退费条件。',bullets:['列出学费、材料和额外服务。','了解课程开始后的退费规则。','避免把就业或学习效果当作无条件保证。']}
  ],
  faq:[['这个样板可以报名吗？','不可以。公开练习可以阅读，但没有真实招生、付费课程或教师服务。'],['四周一定能学会吗？','不能保证。学习进度与起点、时间、反馈和课程安排有关。']]
};

for (const site of [...sites, online]) {
  const pathname = researchPath(site.slug);
  const title = `${site.guideTitle}｜${site.name}网站研究 - 张富强`;
  const description = `${site.guideIntro} 查看张富强对${site.name}访客任务、网站内容与交互样板的研究。`;
  const schema = [breadcrumbSchema([['行业研究','/zh-hans/industries/'],[site.name,pathname]]),{'@context':'https://schema.org','@type':'Article',headline:site.guideTitle,description:site.guideIntro,inLanguage:'zh-Hans',author:personRef('zh-hans'),publisher:personRef('zh-hans'),mainEntityOfPage:url(pathname),datePublished:'2026-11-19'}];
  const sections = site.sections.map((part,index)=>`<section><h2 id="question-${index+1}">${esc(part.heading)}</h2><p>${esc(part.lead)}</p><ul class="list">${part.bullets.map(item=>`<li>${esc(item)}</li>`).join('')}</ul></section>`).join('');
  const questions = site.faq.map(([q,a])=>`<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('');
  page({pathname,title,description,active:'/zh-hans/industries/',schema,
    hero:`<main><div class="page-head"><div class="wrap">${crumbs([['行业研究','/zh-hans/industries/'],[site.name]])}<span class="eyebrow">${esc(site.subtitle)} · 网站研究</span><h1>${esc(site.guideTitle)}</h1><p>${esc(site.guideIntro)}</p></div></div>`,
    body:`<section class="section"><div class="wrap content-layout"><article class="prose"><div class="answer"><strong>这个行业站要先回答什么？</strong><p>${esc(site.guideIntro)} 访客需要能核对条件、比较方案，并找到可信的下一步。</p></div>${sections}<h2>访客常见疑问</h2>${questions}<h2>一个可体验的页面组</h2><p>张富强制作了首页、任务指南和交互工具，用来检查访客是否能顺利完成这件事。工具仅在浏览器内生成结果，不向真实机构提交信息。</p><p><a href="/demos/${esc(site.slug)}/">打开${esc(site.name)}交互样板 ↗</a></p><p>内容整理：<a href="/zh-hans/about/">张富强</a> · 发布：2026 年 11 月 19 日。</p></article><aside class="side"><strong>本页问题</strong>${site.sections.map((part,index)=>`<a href="#question-${index+1}">${esc(part.heading)}</a>`).join('')}<a href="/demos/${esc(site.slug)}/">体验交互样板 ↗</a><a href="/zh-hans/industries/">返回九个行业</a></aside></div></section></main>`});
}

const casePath = '/zh-hans/cases/psmt5/';
page({pathname:casePath,title:'磐石量化品牌词搜索与 AI 摘要可见性观察｜张富强案例',description:'基于用户提供的 Google、百度品牌词截图，记录 psmt5.com 的当次自然搜索展示与 AI 摘要提及，并说明证据边界。',active:casePath,
  schema:[breadcrumbSchema([['磐石量化案例',casePath]]),{'@context':'https://schema.org','@type':'Article',headline:'磐石量化品牌词搜索与 AI 摘要可见性观察',inLanguage:'zh-Hans',author:personRef('zh-hans'),publisher:personRef('zh-hans'),mainEntityOfPage:url(casePath),datePublished:'2026-11-19'}],
  hero:`<main><div class="page-head"><div class="wrap">${crumbs([['磐石量化案例']])}<span class="eyebrow">自有品牌 · 截图证据</span><h1>磐石量化：品牌词搜索与 AI 摘要观察。</h1><p>我们把 Google、百度的搜索结果与磐石量化官方渠道放在一起看。</p></div></div>`,
  body:`<section class="section"><div class="wrap content-layout"><article class="prose"><div class="answer"><strong>当次观察</strong><p>用户于 2026 年 11 月提供的截图中，查询“磐石量化”时，psmt5.com 为 Google 页面首个自然结果、百度 AI 摘要后首个可见自然结果；Google AI 概览提及品牌。</p></div><h2>先确认主体</h2><p><a href="https://www.psmt5.com/panshi-quant/" rel="noopener noreferrer">磐石量化品牌事实页</a>列出官网和官方渠道。团队确认知乎“磐石量化”账号属于其品牌。搜索摘要中出现的其他同名企业，不能据此认定与团队相关。</p><h2>逐张看证据</h2><div class="evidence"><figure><a href="/assets/evidence/google-brand.png"><img src="/assets/evidence/google-brand.png" alt="Google 搜索磐石量化，官网为首个自然结果且 AI 概览提及品牌" loading="lazy"></a><figcaption>Google 品牌词搜索画面。</figcaption></figure><figure><a href="/assets/evidence/baidu-organic.png"><img src="/assets/evidence/baidu-organic.png" alt="百度搜索磐石量化，官网为 AI 摘要后首个可见自然结果" loading="lazy"></a><figcaption>百度品牌词自然结果。</figcaption></figure><figure><a href="/assets/evidence/baidu-ai.png"><img src="/assets/evidence/baidu-ai.png" alt="百度 AI 摘要提及磐石量化知乎账号" loading="lazy"></a><figcaption>百度 AI 摘要画面。</figcaption></figure></div><h2>这次搜索说明了什么？</h2><p>在提供的画面中，磐石量化官网出现在靠前的自然结果，Google AI 概览也提到了品牌。搜索展示会随时间、地区和设备变化；如果要判断持续表现，还需要查看站长平台里的展示、点击与实际咨询。</p><h2>下一步怎样复核？</h2><p>补齐原始查询条件、官方知乎主页地址、Search Console 与百度搜索资源平台数据，并分开记录自然搜索位置、AI 提及、页面引用和实际访问。</p><p>整理：<a href="/zh-hans/about/">张富强</a> · 发布：2026 年 11 月 19 日。<a href="/demos/trading-tech/">查看交互式观察记录工具 ↗</a></p></article><aside class="side"><strong>证据边界</strong><p>查看 Google 与百度的原始搜索画面。</p><a href="https://www.psmt5.com/panshi-quant/">官网品牌事实页 ↗</a><a href="/demos/trading-tech/">品牌观察工具 ↗</a><a href="/zh-hans/method/">张富强复核方法</a></aside></div></section></main>`});

page({pathname:'/zh-hans/project-brief/',title:'网站 SEO 与 GEO 项目需求单怎么准备｜张富强',description:'用一页清单整理目标客户、市场、现有资料、行业审核人和网站目标。可进入张富强交互原型在浏览器内生成需求单。',active:'',schema:breadcrumbSchema([['项目需求单','/zh-hans/project-brief/']]),
  hero:`<main><div class="page-head"><div class="wrap">${crumbs([['项目需求单']])}<span class="eyebrow">项目准备</span><h1>建站之前，先把需求写在一页纸上。</h1><p>这份清单帮助团队内部讨论。当前交互工具只在浏览器内生成文本，没有咨询提交、客服后台或邮件自动发送。</p></div></div>`,
  body:`<section class="section"><div class="wrap content-layout"><article class="prose"><h2>需要先准备的六项资料</h2><ol class="steps"><li><strong>业务与主体</strong>品牌名称、实际运营方、产品或服务范围。</li><li><strong>目标客户与地区</strong>谁会搜索、在哪些国家或城市、使用什么语言。</li><li><strong>客户真实问题</strong>销售、客服和现有客户最常问的具体问题。</li><li><strong>可公开证据</strong>产品参数、流程、案例授权、截图、合同或资质资料。</li><li><strong>交付与咨询路径</strong>希望访客比较、下载、试用或联系谁。</li><li><strong>审核和维护人</strong>谁确认事实、翻译、法律或行业专业内容。</li></ol><div class="answer"><strong>现在就能做</strong><p>先用交互原型生成一份可复制的需求单，在内部核对后再决定页面和语言优先级。</p></div><p><a class="button" href="/prototype/index.html#/contact">打开需求单生成器 ↗</a></p></article><aside class="side"><strong>可参考</strong><a href="/zh-hans/services/">交付内容</a><a href="/zh-hans/industries/">行业研究</a></aside></div></section></main>`});

// Every public language variant has its own readable content and the same page path.
for (const locale of locales) {
  const prefix = `/${locale.code}/`;
  const local = suffix => prefix + suffix;
  const localCrumbs = (name,pathname) => `<div class="crumbs"><a href="${prefix}">${esc(locale.common.home)}</a> / ${pathname ? `<a href="${pathname}">${esc(name)}</a>` : esc(name)}</div>`;
  const localSchema = (name,pathname,parent) => ({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:locale.common.home,item:url(prefix)},...(parent?[{'@type':'ListItem',position:2,name:parent[0],item:url(parent[1])}]:[]),{'@type':'ListItem',position:parent?3:2,name,item:url(pathname)}]});
  const localHero = (eyebrow,h1,intro,crumb='') => `<main><div class="page-head"><div class="wrap">${crumb}<span class="eyebrow">${esc(eyebrow)}</span><h1>${esc(h1)}</h1><p>${esc(intro)}</p></div></div>`;
  const localSections = sections => sections.map(([heading,paragraph])=>`<h2>${esc(heading)}</h2><p>${esc(paragraph)}</p>`).join('');
  const localCard = (href,title,text) => card(href,locale.nav[3],title,text,`${esc(locale.common.read)} ↗`);
  const localIndustryCards = [...sites,online].map(site=>localCard(local(`industries/${site.slug}/`),locale.items[site.slug][0],locale.items[site.slug][1])).join('');
  page({pathname:prefix,title:locale.home.title,description:locale.home.description,active:prefix,
    schema:person(locale.code),
    hero:`<main><section class="hero"><div class="wrap grid"><div><span class="eyebrow">SEO × GEO · ${esc(about[locale.code].name)}</span><h1>${esc(about[locale.code].name)}<br>${esc(locale.home.h1)}</h1><p>${esc(locale.home.intro)}</p><div class="actions"><a class="button" href="${local('services/')}">${esc(locale.nav[1])} ↗</a><a class="button light" href="${local('about/')}">${esc(about[locale.code].label)}</a></div></div><div class="hero-card"><strong>${esc(locale.home.feature)}</strong>${locale.home.features.map(text=>`<p>${esc(text)}</p>`).join('')}</div></div></section>`,
    body:`<section class="section"><div class="wrap"><span class="eyebrow">${esc(locale.nav[3])}</span><h2>${esc(locale.home.industryTitle)}</h2><p class="section-intro">${esc(locale.home.industryIntro)}</p><div class="grid-3">${localIndustryCards}</div></div></section><section class="section alt"><div class="wrap"><div class="cta"><div><strong>${esc(locale.brief.h1)}</strong><p>${esc(locale.brief.intro)}</p></div><a class="button" href="${local('project-brief/')}">${esc(locale.cta)} ↗</a></div></div></section></main>`});
  for (const [suffix,content,navIndex] of [['services/',locale.services,1],['method/',locale.method,2]]) {
    const pathname=local(suffix);
    page({pathname,title:content.title,description:content.description,active:pathname,schema:localSchema(locale.nav[navIndex],pathname),
      hero:localHero(locale.nav[navIndex],content.h1,content.intro,localCrumbs(locale.nav[navIndex])),
      body:`<section class="section"><div class="wrap content-layout"><article class="prose">${localSections(content.sections)}<p><a href="${local('industries/')}">${esc(locale.nav[3])} ↗</a></p></article><aside class="side"><strong>${esc(locale.common.next)}</strong><a href="${local('industries/')}">${esc(locale.nav[3])}</a><a href="${local('project-brief/')}">${esc(locale.cta)}</a></aside></div></section></main>`});
  }
  const industryIndex=local('industries/');
  page({pathname:industryIndex,title:locale.industries.title,description:locale.industries.description,active:industryIndex,schema:localSchema(locale.nav[3],industryIndex),
    hero:localHero(locale.nav[3],locale.industries.h1,locale.industries.intro,localCrumbs(locale.nav[3])),
    body:`<section class="section"><div class="wrap"><div class="grid-3">${localIndustryCards}</div></div></section></main>`});
  for (const site of [...sites,online]) {
    const [title,intro,checks]=locale.items[site.slug];
    const pathname=local(`industries/${site.slug}/`);
    const focus=focusGuides[locale.code]?.[site.slug];
    const focusSections=focus?.sections.map(([heading,paragraph])=>`<section><h2>${esc(heading)}</h2><p>${esc(paragraph)}</p></section>`).join('') || '';
    const focusQuestions=focus ? `<h2>${esc(locale.common.questions)}</h2>${focus.questions.map(([question,answer])=>`<h3>${esc(question)}</h3><p>${esc(answer)}</p>`).join('')}` : '';
    const articleSchema={'@context':'https://schema.org','@type':'Article',headline:title,description:intro,inLanguage:locale.htmlLang,author:personRef(locale.code),publisher:personRef(locale.code),mainEntityOfPage:url(pathname),datePublished:'2026-11-19'};
    page({pathname,title:`${title} | Zhang Fuqiang`,description:intro,active:industryIndex,schema:[localSchema(title,pathname,[locale.nav[3],industryIndex]),articleSchema],
      hero:localHero(locale.nav[3],title,intro,localCrumbs(locale.nav[3],industryIndex)),
      body:`<section class="section"><div class="wrap content-layout"><article class="prose"><div class="answer"><strong>${esc(title)}</strong><p>${esc(intro)}</p></div><h2>${esc(locale.common.next)}</h2><ol class="steps">${checks.map(text=>`<li>${esc(text)}</li>`).join('')}</ol>${focusSections}${focusQuestions}${focus?'':`<p>${esc(locale.industries.intro)}</p>`}<p><a href="/demos/${esc(site.slug)}/" hreflang="zh-CN">${esc(locale.common.demo)} ↗</a></p><p><a href="${industryIndex}">${esc(locale.nav[3])} ↗</a></p><p class="byline"><a href="${local('about/')}">${esc(about[locale.code].byline)}</a></p></article><aside class="side"><strong>${esc(locale.common.next)}</strong><a href="${local('method/')}">${esc(locale.nav[2])}</a><a href="${local('project-brief/')}">${esc(locale.cta)}</a></aside></div></section></main>`});
  }
  const casePathLocal=local('cases/psmt5/');
  page({pathname:casePathLocal,title:locale.case.title,description:locale.case.description,active:casePathLocal,
    schema:[localSchema(locale.nav[4],casePathLocal),{'@context':'https://schema.org','@type':'Article',headline:locale.case.h1,inLanguage:locale.htmlLang,author:personRef(locale.code),publisher:personRef(locale.code),mainEntityOfPage:url(casePathLocal),datePublished:'2026-11-19'}],
    hero:localHero(locale.nav[4],locale.case.h1,locale.case.intro,localCrumbs(locale.nav[4])),
    body:`<section class="section"><div class="wrap content-layout"><article class="prose">${localSections(locale.case.sections)}<div class="evidence"><figure><a href="/assets/evidence/google-brand.png"><img src="/assets/evidence/google-brand.png" alt="Google search screenshot for Panshi Quant" loading="lazy"></a><figcaption>Google</figcaption></figure><figure><a href="/assets/evidence/baidu-organic.png"><img src="/assets/evidence/baidu-organic.png" alt="Baidu organic result screenshot for Panshi Quant" loading="lazy"></a><figcaption>Baidu</figcaption></figure><figure><a href="/assets/evidence/baidu-ai.png"><img src="/assets/evidence/baidu-ai.png" alt="Baidu AI summary screenshot for Panshi Quant" loading="lazy"></a><figcaption>Baidu AI</figcaption></figure></div><p><a href="https://www.psmt5.com/panshi-quant/" rel="noopener noreferrer">psmt5.com ↗</a></p><p class="byline"><a href="${local('about/')}">${esc(about[locale.code].byline)}</a></p></article><aside class="side"><strong>${esc(locale.common.source)}</strong><a href="${local('method/')}">${esc(locale.nav[2])}</a></aside></div></section></main>`});
  const briefPath=local('project-brief/');
  page({pathname:briefPath,title:locale.brief.title,description:locale.brief.description,active:'',schema:localSchema(locale.common.brief,briefPath),
    hero:localHero(locale.common.brief,locale.brief.h1,locale.brief.intro,localCrumbs(locale.common.brief)),
    body:`<section class="section"><div class="wrap content-layout"><article class="prose"><ol class="steps">${locale.brief.fields.map(field=>`<li>${esc(field)}</li>`).join('')}</ol><p><a href="${local('services/')}">${esc(locale.nav[1])} ↗</a></p></article><aside class="side"><strong>${esc(locale.common.next)}</strong><a href="${local('industries/')}">${esc(locale.nav[3])}</a></aside></div></section></main>`});
}

for (const locale of languageOptions) {
  const prefix=`/${locale.code}/`;
  const pathname=prefix+'about/';
  const profile=about[locale.code];
  const breadcrumbs={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:locale.common.home,item:url(prefix)},{'@type':'ListItem',position:2,name:profile.label,item:url(pathname)}]};
  const profileSchema={'@context':'https://schema.org','@type':'ProfilePage',mainEntity:person(locale.code)};
  page({pathname,title:profile.title,description:profile.description,active:'',schema:[breadcrumbs,profileSchema],
    hero:`<main><div class="page-head"><div class="wrap"><div class="crumbs"><a href="${prefix}">${esc(locale.common.home)}</a> / ${esc(profile.label)}</div><div class="profile-mark" aria-hidden="true">张</div><span class="eyebrow">${esc(profile.name)} · SEO × GEO</span><h1>${esc(profile.h1)}</h1><p>${esc(profile.intro)}</p></div></div>`,
    body:`<section class="section"><div class="wrap content-layout"><article class="prose">${profile.sections.map(([heading,text])=>`<section><h2>${esc(heading)}</h2><p>${esc(text)}</p></section>`).join('')}<div class="answer"><strong>${esc(profile.name)}</strong><p><a href="${about.baike}" rel="noopener noreferrer">${esc(profile.baikeLabel)}</a></p></div></article><aside class="side"><strong>${esc(profile.label)}</strong><a href="${prefix}services/">${esc(profile.servicesLabel)}</a><a href="${prefix}cases/psmt5/">${esc(profile.caseLabel)}</a><a href="${about.baike}" rel="noopener noreferrer">${esc(profile.baikeLabel)}</a></aside></div></section></main>`});
}

for (const filename of fs.readdirSync(path.join(__dirname,'articles')).filter(name=>name.endsWith('.json')).sort()) {
  const batch = require(path.join(__dirname,'articles',filename));
  for (const [slug, article] of Object.entries(batch.articles)) {
    for (const locale of languageOptions) {
      const copy = article.locales[locale.code];
      if (!copy || copy.sections.length < 4) throw new Error(`Incomplete ${filename} ${slug} ${locale.code}`);
      const prefix=`/${locale.code}/`;
      const pathname=`${prefix}articles/${slug}/`;
      const articleSchema={'@context':'https://schema.org','@type':'Article',headline:copy.title,description:copy.description,inLanguage:locale.htmlLang,author:personRef(locale.code),publisher:personRef(locale.code),mainEntityOfPage:url(pathname),datePublished:batch.date,dateModified:batch.date};
      const breadcrumb={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:locale.common.home,item:url(prefix)},{'@type':'ListItem',position:2,name:locale.nav[2],item:url(prefix+'method/')},{'@type':'ListItem',position:3,name:copy.title,item:url(pathname)}]};
      page({pathname,title:`${copy.title} | Zhang Fuqiang`,description:copy.description,active:prefix+'method/',schema:[breadcrumb,articleSchema],
        hero:`<main><div class="page-head"><div class="wrap"><div class="crumbs"><a href="${prefix}">${esc(locale.common.home)}</a> / <a href="${prefix}method/">${esc(locale.nav[2])}</a></div><span class="eyebrow">SEO × GEO · ${esc(batch.date)}</span><h1 style="overflow-wrap:anywhere">${esc(copy.title)}</h1><p>${esc(copy.lead)}</p></div></div>`,
        body:`<section class="section"><div class="wrap content-layout"><article class="prose"${article.wrapLongTokens ? ' style="overflow-wrap:anywhere"' : ''}>${copy.sections.map(([heading,paragraph])=>`<section><h2>${esc(heading)}</h2><p>${esc(paragraph)}</p></section>`).join('')}<p><a href="${esc(article.source)}" rel="noopener noreferrer">${esc(copy.source_label)}</a></p><p>${copy.related.map(([href,label])=>`<a href="${esc(href)}">${esc(label)}</a>`).join(' · ')}</p><p class="byline"><a href="${prefix}about/">${esc(about[locale.code].byline)}</a> · ${esc(batch.date)}</p></article><aside class="side"><strong>${esc(locale.nav[2])}</strong><a href="${prefix}method/">${esc(locale.nav[2])}</a><a href="${prefix}services/">${esc(locale.nav[1])}</a></aside></div></section></main>`});
    }
  }
}
for (const locale of languageOptions) {
  const file=path.join(out,locale.code,'method','index.html');
  const links=fs.readdirSync(path.join(__dirname,'articles')).filter(name=>name.endsWith('.json')).sort().flatMap(filename=>{
    const batch=require(path.join(__dirname,'articles',filename));
    return Object.entries(batch.articles).map(([slug,article])=>`<a href="/${locale.code}/articles/${slug}/">${esc(article.locales[locale.code].title)}</a>`);
  });
  const html=fs.readFileSync(file,'utf8');
  if (!html.includes('</article>')) throw new Error(`No method article: ${file}`);
  fs.writeFileSync(file,html.replace('</article>',`<section><h2>${esc(locale.nav[2])} · ${esc('2026-11-27')}</h2><p>${links.join(' · ')}</p></section></article>`),'utf8');
}

write('/index.html',`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, follow"><link rel="canonical" href="${base}/zh-hans/"><link rel="icon" type="image/png" href="/favicon.png"><meta http-equiv="refresh" content="0;url=/zh-hans/"><title>张富强 Zhang Fuqiang</title></head><body><p><a href="/zh-hans/">进入张富强中文网站</a></p></body></html>`);
write('/404.html',`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>页面未找到｜张富强</title><link rel="stylesheet" href="/assets/site.css"></head><body>${header('')}<main class="section"><div class="wrap"><h1>页面未找到</h1><p>请从 <a href="/zh-hans/">张富强首页</a> 或 <a href="/zh-hans/industries/">行业研究</a> 继续浏览。</p></div></main>${footer()}`);
write('/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
write('/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map(item=>`  <url><loc>${url(item)}</loc></url>`).join('\n')}\n</urlset>\n`);

const demoSource = path.join(root,'zh-hans','industries');
const demoTarget = path.join(out,'demos');
const evidenceFiles = [
  ['谷歌-品牌词-官网与AI概览.png','google-brand.png'],
  ['百度-品牌词-官网自然结果.png','baidu-organic.png'],
  ['百度-品牌词-AI摘要.png','baidu-ai.png']
];
fs.cpSync(demoSource,demoTarget,{recursive:true});
for (const item of fs.readdirSync(demoTarget,{recursive:true,withFileTypes:true})) {
  if (!item.isFile() || !item.name.endsWith('.html')) continue;
  const file = path.join(item.parentPath,item.name);
  let html = fs.readFileSync(file,'utf8');
  html = html.replaceAll('index.html#/', 'prototype/index.html#/');
  for (const [source,target] of evidenceFiles) html = html.replaceAll(`../../../../证据/磐石量化/${source}`, `/assets/evidence/${target}`);
  fs.writeFileSync(file,html,'utf8');
}
let prototype = fs.readFileSync(path.join(root,'index.html'),'utf8');
prototype = prototype.replace('<meta name="theme-color"', '<meta name="robots" content="noindex, follow">\n  <meta name="theme-color"');
prototype = prototype.replaceAll('zh-hans/industries/', '/demos/');
write('/prototype/index.html',prototype);

const partsSource = path.join(root,'excavator-parts');
const partsTarget = path.join(out,'excavator-parts');
fs.mkdirSync(path.join(partsTarget,'assets'),{recursive:true});
for (const file of ['catalog.js','shop.js','style.css','mark.svg']) {
  fs.copyFileSync(path.join(partsSource,file),path.join(partsTarget,file));
}
const inlineImage = file => 'data:image/webp;base64,' + fs.readFileSync(path.join(partsSource,'previews',file),'base64');
const previews = {};
for (const file of fs.readdirSync(path.join(partsSource,'assets')).filter(name=>name.endsWith('.webp'))) {
  fs.copyFileSync(path.join(partsSource,'assets',file),path.join(partsTarget,'assets',file));
  if (file !== 'quarry.webp') previews[path.parse(file).name] = inlineImage(file);
}
const partsText = file => fs.readFileSync(path.join(partsSource,file),'utf8');
const partsHtml = partsText('index.html')
  .replaceAll('"mark.svg"',`"data:image/svg+xml;base64,${Buffer.from(partsText('mark.svg')).toString('base64')}"`)
  .replace('"assets/quarry.webp"',`"${inlineImage('quarry.webp')}"`)
  .replace('<link rel="stylesheet" href="style.css">',()=>`<style>${partsText('style.css')}</style>`)
  .replace('type="application/json">{}',()=>`type="application/json">${json(previews)}`)
  .replace('<script src="catalog.js"></script>',()=>`<script>${partsText('catalog.js')}</script>`)
  .replace('<script src="shop.js"></script>',()=>`<script>${partsText('shop.js')}</script>`);
write('/excavator-parts/index.html',partsHtml);
for (const [source,target] of evidenceFiles) {
  const dest = path.join(out,'assets','evidence',target);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.copyFileSync(path.join(root,'证据','磐石量化',source),dest);
}
console.log(`Built ${indexable.length} indexable pages, 9 demo sites, prototype and sitemap in ${out}`);
