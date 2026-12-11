const fs=require('fs');
const path=require('path');
const vm=require('vm');
const sites=require('./data');
const root=path.join(__dirname,'..');
const industryRoot=path.join(root,'zh-hans','industries');
const htmlFiles=[path.join(industryRoot,'index.html')];
for(const site of sites){
  for(const page of ['index.html','guide/index.html','tool/index.html'])htmlFiles.push(path.join(industryRoot,site.slug,page));
}
for(const page of ['index.html','course/index.html','plan/index.html'])htmlFiles.push(path.join(industryRoot,'online-education',page));

for(const file of htmlFiles){
  const html=fs.readFileSync(file,'utf8');
  if(!html.includes('name="robots" content="noindex, nofollow"'))throw Error(`Missing demo noindex: ${file}`);
  if((html.match(/<h1\b/g)||[]).length!==1)throw Error(`Expected one H1: ${file}`);
  if(!html.includes('name="description"'))throw Error(`Missing description: ${file}`);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
  if(new Set(ids).size!==ids.length)throw Error(`Duplicate ID: ${file}`);
  for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const url=match[1];
    if(/^[a-z]+:/i.test(url))continue;
    const [pathname,fragment]=url.split('#');
    const target=pathname?path.resolve(path.dirname(file),decodeURIComponent(pathname.split('?')[0])):file;
    if(!fs.existsSync(target))throw Error(`Broken local link: ${file} → ${url}`);
    if(fragment&&!fragment.startsWith('/')&&target.endsWith('.html')){
      const targetHtml=target===file?html:fs.readFileSync(target,'utf8');
      if(!targetHtml.includes(`id="${fragment}"`))throw Error(`Missing target anchor: ${file} → ${url}`);
    }
  }
}

const cases={
  evidence:{query:'磐石量化',platform:'Google',date:'2026-11-19',surface:'自然结果',citation:'未核对'},
  rfq:{part:'<script>alert(1)</script>',drawing:'Rev B',material:'合金钢',quantity:'100',destination:'德国',inspection:''},
  travel:{destination:'某城市',adults:'2',children:'1',days:'5',transport:'1000',hotel:'300',daily:'200',other:'100'},
  visit:{appointment:'booked',visit:'first',location:'unknown'},
  legal:{stage:'before',documents:'partial',fees:'unknown'},
  cosmetology:{a:'课程 A',priceA:'5000',hoursA:'100',b:'课程 B',priceB:'4000',hoursB:'80'},
  machinery:{siteWidth:'1800',requiredDepth:'2.5',machineWidth:'1500',machineDepth:'3.2'},
  inventory:{book:'100',counted:'97',unitPrice:'20'}
};
const toolCode=fs.readFileSync(path.join(industryRoot,'_shared','tool.js'),'utf8');
for(const [type,values] of Object.entries(cases)){
  const handlers={};
  const form={addEventListener:(name,handler)=>{handlers[name]=handler},values};
  const output={hidden:true,scrollIntoView(){}};
  const nodes={
    '#taskForm':form,'#toolOutput':output,'#resultBody':{innerHTML:''},'#resultTitle':{textContent:''},
    '#copyResult':{addEventListener(){}},'#copyStatus':{textContent:''}
  };
  const context={
    document:{querySelector:selector=>nodes[selector],body:{dataset:{tool:type}}},
    FormData:class{constructor(current){this.current=current}*[Symbol.iterator](){yield* Object.entries(this.current.values)}},
    navigator:{clipboard:{writeText:async()=>{}}}
  };
  vm.runInNewContext(toolCode,context,{filename:'tool.js'});
  handlers.submit({preventDefault(){}});
  if(output.hidden||!nodes['#resultTitle'].textContent||!nodes['#resultBody'].innerHTML.includes('result-block'))throw Error(`Tool failed: ${type}`);
  if(type==='travel'&&!nodes['#resultBody'].innerHTML.includes('3,300'))throw Error('Travel total incorrect');
  if(type==='inventory'&&!nodes['#resultBody'].innerHTML.includes('-3'))throw Error('Inventory variance incorrect');
  if(type==='rfq'&&nodes['#resultBody'].innerHTML.includes('<script>'))throw Error('RFQ output was not escaped');
}
console.log(`${htmlFiles.length} pages: local links, anchors, H1, metadata and IDs verified; 8 tools generated results`);
