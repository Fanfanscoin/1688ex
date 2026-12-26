const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname,'..','dist');
const origin = 'https://www.1688ex.com';
const languages = {'zh-hans':'zh-Hans','zh-hant':'zh-Hant',en:'en',de:'de',ja:'ja',th:'th','pt-br':'pt-BR'};
const focusGuides = require('./focus-guides');
const sitemap = fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>match[1]);
const dailyArticlePages = fs.readdirSync(path.join(__dirname,'articles')).filter(name=>name.endsWith('.json')).reduce((sum,name)=>sum+Object.keys(require(path.join(__dirname,'articles',name)).articles).length*Object.keys(languages).length,0);
assert.equal(urls.length,112+dailyArticlePages,'sitemap should list base pages and published articles');
assert.equal(fs.readFileSync(path.join(root,'google0c8d0b72eccec37c.html'),'utf8').trim(),'google-site-verification: google0c8d0b72eccec37c.html','Google verification file must remain at the site root');
const favicon = fs.readFileSync(path.join(root,'favicon.png'));
assert.deepEqual([...favicon.subarray(0,8)],[137,80,78,71,13,10,26,10],'favicon must be a PNG at the site root');
assert.ok(!urls.some(url=>url.includes('google0c8d0b72eccec37c.html')),'verification file must not be in the sitemap');
assert.equal(new Set(urls).size,urls.length,'sitemap must not repeat URLs');
let checkedLinks = 0;
let checkedPages = 0;

function diskFile(pathname) {
  const relative = decodeURIComponent(pathname).replace(/^\//,'');
  const candidate = path.join(root,relative);
  assert.ok(path.resolve(candidate).startsWith(path.resolve(root)+path.sep),'link left output directory');
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  return path.join(candidate,'index.html');
}
function checkFile(file) {
  const pathname = '/'+path.relative(root,file).replaceAll('\\','/');
  const pageUrl = new URL(pathname,origin);
  const html = fs.readFileSync(file,'utf8');
  checkedPages++;
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const ref = match[1].replaceAll('&amp;','&');
    if (ref.includes('${') || ref.startsWith('#') || ref.startsWith('mailto:') || ref.startsWith('tel:') || ref.startsWith('data:')) continue;
    const target = new URL(ref,pageUrl);
    if (target.origin!==origin) continue;
    const local = diskFile(target.pathname);
    assert.ok(fs.existsSync(local),`${pathname}: missing ${ref}`);
    if (target.hash && !target.hash.startsWith('#/')) {
      const targetText = fs.readFileSync(local,'utf8');
      const id = decodeURIComponent(target.hash.slice(1));
      assert.ok(targetText.includes(`id="${id}"`),`${pathname}: missing #${id} in ${target.pathname}`);
    }
    checkedLinks++;
  }
}
function walk(folder) {
  for (const entry of fs.readdirSync(folder,{withFileTypes:true})) {
    const file = path.join(folder,entry.name);
    if (entry.isDirectory()) walk(file);
    else if (entry.name.endsWith('.html')) checkFile(file);
  }
}
walk(root);
for (const url of urls) {
  const match = new URL(url).pathname.match(/^\/([a-z-]+)\/(.*)$/);
  assert.ok(match && languages[match[1]],'sitemap contains non-production page');
  const file = diskFile(new URL(url).pathname);
  const html = fs.readFileSync(file,'utf8');
  assert.ok(html.includes(`<html lang="${languages[match[1]]}">`),`wrong language: ${url}`);
  assert.doesNotMatch(html,/知域|ZHIYU|Zhiyu/,`old brand remains: ${url}`);
  assert.ok(html.includes('<details class="language-switch">'),`missing visible language menu: ${url}`);
  assert.match(html,/<h1\b[^>]*>[^<]+/,'indexable page needs an H1');
  assert.match(html,/<meta name="description" content="[^"]+">/);
  assert.ok(html.includes(`<link rel="canonical" href="${url}">`),`wrong canonical: ${url}`);
  assert.ok(html.includes('<link rel="icon" type="image/png" href="/favicon.png">'),`missing favicon: ${url}`);
  assert.ok(html.includes('<meta name="robots" content="index, follow">'),`not indexable: ${url}`);
  for (const [code,lang] of Object.entries(languages)) {
    const other = `${origin}/${code}/${match[2]}`;
    assert.ok(html.includes(`<link rel="alternate" hreflang="${lang}" href="${other}">`),`missing alternate ${lang}: ${url}`);
    assert.ok(urls.includes(other),`alternate has no matching page: ${other}`);
  }
  const structured = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(match => {
    const parsed = JSON.parse(match[1]);
    return Array.isArray(parsed) ? parsed : [parsed];
  });
  if (match[2] === 'about/') {
    const profile = structured.find(item => item['@type'] === 'ProfilePage');
    assert.equal(profile?.mainEntity?.['@type'],'Person',`missing person profile: ${url}`);
    assert.equal(profile.mainEntity.url,url,`wrong person URL: ${url}`);
    assert.ok(profile.mainEntity.sameAs?.some(link => link.includes('baike.baidu.com/item/')),`missing Baidu Baike identity: ${url}`);
    assert.ok(html.includes('baike.baidu.com/item/'),`missing visible Baidu Baike link: ${url}`);
  }
  if (match[2].startsWith('industries/') && match[2] !== 'industries/') {
    const breadcrumbs = structured.find(item => item['@type'] === 'BreadcrumbList');
    assert.ok(breadcrumbs,`industry page has no breadcrumbs: ${url}`);
    assert.equal(breadcrumbs.itemListElement.length,3,`industry breadcrumb hierarchy: ${url}`);
    assert.equal(breadcrumbs.itemListElement[1].item,`${origin}/${match[1]}/industries/`, `industry breadcrumb parent: ${url}`);
    const article = structured.find(item => item['@type'] === 'Article');
    assert.equal(article?.inLanguage,languages[match[1]],`article language: ${url}`);
    const slug = match[2].split('/')[1];
    if (focusGuides[match[1]]?.[slug]) {
      assert.ok((html.match(/<h2>/g) || []).length >= 5,`focused guide needs detailed sections: ${url}`);
    }
  }
  if (match[2].startsWith('articles/')) {
    const article = structured.find(item => item['@type'] === 'Article');
    assert.equal(article?.inLanguage,languages[match[1]],`article language: ${url}`);
    assert.ok((html.match(/<h2>/g) || []).length >= 4,`article needs substantive sections: ${url}`);
    assert.ok(html.includes('developers.google.com') || html.includes('support.google.com'),`article missing source: ${url}`);
  }
}
for (const sample of ['demos/index.html','demos/travel/index.html','demos/online-education/index.html','prototype/index.html','excavator-parts/index.html']) {
  assert.match(fs.readFileSync(path.join(root,sample),'utf8'),/noindex/);
}
const prototype = fs.readFileSync(path.join(root,'prototype/index.html'),'utf8');
assert.ok(prototype.includes('<details class="prototype-language-switch">'),'prototype needs a visible language menu');
for (const code of Object.keys(languages)) assert.ok(prototype.includes(`${origin}/${code}/`),`prototype missing ${code} link`);
assert.ok(!sitemap.includes('/demos/'));
assert.ok(!sitemap.includes('/prototype/'));
assert.ok(!sitemap.includes('/excavator-parts/'));
assert.ok(!fs.existsSync(path.join(root,'excavator-parts','README.md')));
const storefront = fs.readFileSync(path.join(root,'excavator-parts','index.html'),'utf8');
const catalogFile = path.join(root,'excavator-parts','catalog.js');
assert.ok(storefront.includes(fs.readFileSync(catalogFile,'utf8')), 'Missing embedded catalog');
const {groups,parts,modelsByMaker} = require(catalogFile);
assert.equal(new Set(parts.map(part => part.number)).size,parts.length,'Duplicate quote keys');
assert.ok(modelsByMaker.every(list => list.length > 1),'Each brand needs multiple models');
assert.ok(groups.every((group,index) => parts.some(part => part.group === index)),'Empty category');
assert.match(storefront, /class="scene" src="data:image\/webp;base64,/);
const previews = JSON.parse(storefront.match(/id="previews" type="application\/json">([^<]+)</)[1]);
for (const {image,number} of parts) assert.ok(previews[image],`Missing product image: ${number}`);
for (const file of fs.readdirSync(path.join(root,'excavator-parts','assets'))) {
  if (file !== 'quarry.webp') assert.ok(previews[path.parse(file).name]?.startsWith('data:image/webp;base64,'),`Missing inline preview: ${file}`);
}
console.log(`${checkedPages} HTML pages, ${checkedLinks} internal links/assets, ${urls.length} sitemap URLs verified`);
