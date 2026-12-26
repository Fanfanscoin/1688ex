const find = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const dialog = find('dialog');
const panel = find('#panel');
const filters = find('#filters');
const keyword = find('#keyword');
const category = find('#category');
const maker = find('#maker');
const model = find('#model');
const more = find('#more-parts');
const term = find('#term');
const menu = find('nav');
const previews = JSON.parse(find('#previews').textContent);
const original = name => `assets/${name}.webp`;
const preview = name => previews[name] || original(name);
const photo = part => `<img src="${preview(part.image)}" alt="${part.name}示意图">`;

function enhance(target, name) {
  target.dataset.image = name;
  if (target.getAttribute('src') === original(name)) return;
  const full = new Image();
  full.onload = () => {
    if (target.isConnected && target.dataset.image === name) target.src = full.src;
  };
  full.src = original(name);
}
const scene = find('.scene');
previews.quarry = scene.getAttribute('src');
enhance(scene, 'quarry');

find('.categories').innerHTML = groups.map(([name, image], index) => `
  <button class="category" data-group="${index}"><span>${name}<small>${parts.filter(part => part.group === index).length} 款 ${icon('arrow')}</small></span><img src="${preview(image)}" alt=""></button>`).join('');
find('#all-parts').innerHTML = `全部 ${parts.length} 款 ${icon('arrow')}`;
find('.brands').innerHTML = makers.map((name,index) => `<button data-maker="${index}"><b>${name}</b>${aliases[index].split(' ')[0].toUpperCase()}</button>`).join('') +
  `<button data-open="brands">选机型 ${icon('arrow')}</button>`;
groups.forEach(([name], index) => category.add(new Option(name, index)));
makers.forEach((name, index) => maker.add(new Option(name, index)));
maker.add(new Option('通用油品物料','general'));

function refreshModels(value = '') {
  model.options.length = 1;
  model.disabled = maker.value === 'general';
  model.options[0].text = model.disabled ? '按规格选购' : '全部机型';
  modelsByMaker.forEach((list,index) => {
    if (maker.value && maker.value !== String(index)) return;
    const group = document.createElement('optgroup');
    group.label = makers[index];
    for (const code of list) group.append(new Option(code,code));
    model.append(group);
  });
  model.value = value;
}

function normalize(value) {
  return value.normalize('NFKC').toLowerCase().replace(/[\s·.\-_]/g, '').replace(/[×*]/g,'x');
}
const searchFields = parts.map(part => {
  const brands = part.maker === null ? [] : [makers[part.maker], ...aliases[part.maker].split(' ')];
  const variants = brands.flatMap(brand => part.models.map(code => brand + code));
  return [part.label,part.number,part.name,part.tags,groups[part.group][0],...brands,...variants,part.name + part.number].map(normalize);
});
const featuredParts = [...parts.slice(0,6),parts.find(part => part.group === 6),parts.find(part => part.group === 7),...parts.slice(6,8),parts.find(part => part.image === 'grease'),parts.find(part => part.image === 'bearing')];
const catalog = [...featuredParts,...parts.filter(part => !featuredParts.includes(part))];
const modelTerms = new Map();
modelsByMaker.forEach((list,index) => {
  for (const code of list) {
    for (const prefix of ['',makers[index],...aliases[index].split(' ')]) modelTerms.set(normalize(prefix + code),code);
  }
});
const pageSize = 24;
function matchingModel(part) {
  if (model.value && part.models.includes(model.value)) return model.value;
  const query = normalize(keyword.value);
  return part.models.filter(code => query.includes(normalize(code))).sort((left,right) => right.length - left.length)[0];
}
function cardLabel(part) {
  if (part.models.length <= 1) return part.label;
  const match = matchingModel(part);
  return `${makers[part.maker]} ${match || part.models[0]} 等 ${part.models.length} 款`;
}
function drawParts(limit = pageSize) {
  const words = keyword.value.trim().split(/\s+/).map(normalize);
  const results = filters.hidden ? featuredParts : catalog.filter(part => {
    if (category.value && part.group !== Number(category.value)) return false;
    if (maker.value && part.maker !== (maker.value === 'general' ? null : Number(maker.value))) return false;
    if (model.value && !part.models.includes(model.value)) return false;
    return words.every(word => modelTerms.has(word) ? part.models.includes(modelTerms.get(word)) : searchFields[part.id].some(field => field.includes(word)));
  });
  find('#total').textContent = `共 ${results.length} 款`;
  more.hidden = results.length <= limit;
  more.textContent = `加载更多（剩余 ${Math.max(0,results.length - limit)} 款）`;
  more.onclick = () => drawParts(limit + pageSize);
  find('.products').innerHTML = results.slice(0,limit).map(part => `
    <article class="product">
      <button class="part" data-detail="${part.id}">${photo(part)}<strong>${part.name}</strong><span class="model">${cardLabel(part)}</span><span class="number">${part.number}</span></button>
      <button class="add" data-add="${part.id}" aria-label="将${part.name}加入询价单">${icon('plus')}</button>
    </article>`).join('') || `<div class="empty"><h3>没有匹配的配件</h3><p>换个件号或机型试试，也可以直接填写需要的配件。</p><button data-open="help" class="primary">快速询价</button></div>`;
}
function browse(query = '', group = '', brand = '', featured = false, code = '') {
  dialog.close();
  filters.hidden = featured;
  keyword.value = term.value = query;
  category.value = group;
  maker.value = Number(group) >= 6 ? 'general' : brand;
  refreshModels(code);
  find('#results-title').textContent = featured ? '热门配件' : '配件中心';
  find('#catalog-action').innerHTML = featured ? `查看全部 ${icon('arrow')}` : '返回热门配件';
  drawParts();
  find('#catalog').scrollIntoView();
}
find('.lookup').onsubmit = event => {
  event.preventDefault();
  browse(term.value.trim());
};
filters.oninput = event => {
  if (event.target === maker) {
    if (category.value && (Number(category.value) >= 6) !== (maker.value === 'general')) category.value = '';
    refreshModels();
  } else if (event.target === category) {
    if (Number(category.value) >= 6 || maker.value === 'general') {
      maker.value = Number(category.value) >= 6 ? 'general' : '';
      refreshModels();
    }
  } else if (event.target === model && model.value && !maker.value) {
    maker.value = modelsByMaker.findIndex(list => list.includes(model.value));
    refreshModels(model.value);
  }
  term.value = keyword.value;
  drawParts();
};
find('#reset').onclick = () => browse();
drawParts();

const slides = [
  ['quarry','矿场中的履带式液压挖掘机','挖掘机配件，一站配齐',find('.lead p').textContent],
  ['night','夜间装载作业','液压配件，按号选型','从主泵到回转马达，输入旧件铭牌上的编号查找'],
  ['mine','露天采石场装车作业','保养换件，按机型找','查找保养滤芯和密封件，多款配件可合并询价']
];
let activeSlide = 0;
function changeSlide(index) {
  activeSlide = (index + slides.length) % slides.length;
  const [image, alt, heading, intro] = slides[activeSlide];
  scene.src = preview(image);
  scene.alt = alt;
  enhance(scene, image);
  find('h1').textContent = heading;
  find('.lead p').textContent = intro;
  document.querySelectorAll('[data-slide]').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.slide) === activeSlide));
}

const order = {};
const quoteItems = parts.flatMap(part => {
  const variants = part.models.length > 1 ? part.models.map(code => ({part,key:`${part.number}|${code}`,label:`${makers[part.maker]} ${code}`})) : [];
  const label = variants.length ? `${makers[part.maker]} · 机型待确认` : part.label;
  return [{part,key:part.number,label},...variants];
});
let memo = '';
try {
  const saved = JSON.parse(localStorage.getItem('tuoyan-quote') || '{}');
  memo = String(saved.memo || '');
  for (const {key} of quoteItems) {
    const amount = saved.order?.[key];
    if (Number.isInteger(amount) && amount > 0 && amount <= 999) order[key] = amount;
  }
} catch {}
function save() {
  const count = Object.values(order).reduce((sum, amount) => sum + amount, 0);
  find('#count').textContent = count;
  find('#count').classList.toggle('filled', count > 0);
  try { localStorage.setItem('tuoyan-quote', JSON.stringify({order, memo})); } catch {}
}
save();
let timer;
function message(text, action = false) {
  const notice = find('#notice');
  clearTimeout(timer);
  (dialog.open ? dialog : document.body).append(notice);
  notice.textContent = text;
  if (action) notice.insertAdjacentHTML('beforeend', '<button data-open="quote">查看询价单</button>');
  notice.classList.add('show');
  timer = setTimeout(() => notice.classList.remove('show'), 2700);
}
function show(title, content) {
  find('#notice').classList.remove('show');
  find('#panel-title').textContent = title;
  panel.innerHTML = content;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function detail(part) {
  const general = part.maker === null;
  const field = general ? '参考规格' : part.image === 'engine' ? '发动机型号' : part.image === 'bucket' ? '参考斗宽' : '参考件号';
  const choice = part.models.length > 1 ? `<dt>询价机型</dt><dd><select id="quote-model" aria-label="询价机型"><option value="">待确认</option>${part.models.map(code => `<option ${code === matchingModel(part) ? 'selected' : ''}>${code}</option>`).join('')}</select></dd>` : '';
  show(part.name, `${photo(part)}<dl><dt>${field}</dt><dd>${part.number}</dd><dt>${general ? '包装 / 单位' : '参考适配'}</dt><dd>${part.label}</dd><dt>所属分类</dt><dd>${groups[part.group][0]}</dd>${choice}</dl>
    <p>${part.note}</p><small class="hint">图片为同类配件示意，价格及供货情况请询价确认。</small>
    <div class="actions"><button class="outline" data-open="quote">查看询价单</button><button class="primary" data-add="${part.id}">加入询价单</button></div>`);
  enhance(find('#panel img'), part.image);
}
const selected = () => quoteItems.filter(item => order[item.key]);
function quote(quick = false) {
  const lines = selected().map(({part,key,label}) => {
    const amount = order[key];
    return `<div class="line">${photo(part)}<span>${part.name}<small>${part.number}</small><small>${label}</small></span>
      <div class="qty"><button aria-label="减少${part.name}" data-minus="${key}" ${amount === 1 ? 'disabled' : ''}>−</button>${amount}<button aria-label="增加${part.name}" data-plus="${key}" ${amount === 999 ? 'disabled' : ''}>+</button></div>
      <button data-remove="${key}" aria-label="移除${part.name}">${icon('close')}</button></div>`;
  }).join('');
  show(quick ? '快速询价' : '我的询价单', `${lines || '<p>还没有添加配件。你可以直接填写需求，或从 <button class="more" data-query=""><u>配件中心</u></button> 选择。</p>'}
    <label for="memo">${lines ? '补充需求（选填）' : '配件需求'}</label>
    <textarea id="memo" placeholder="例如：小松 PC200-8 液压主泵 1 台，发往广州，请报含运费价格和交期。" maxlength="2000"></textarea>
    <small class="hint">清单仅保存在本机。复制或下载后，请通过微信或邮件发给销售人员。</small>
    <div class="actions"><button class="outline" id="download">下载清单</button><button class="primary" id="copy">复制询价单</button></div>`);
  find('#memo').value = memo;
  find('#memo').oninput = event => { memo = event.target.value; save(); };
  if (quick) find('#memo').focus();
}
async function exportQuote(copy) {
  if (!selected().length && !memo.trim()) {
    find('#memo').focus();
    return message('请先选择配件或填写需求');
  }
  const text = ['配件询价单｜请确认适配、报价及交期', ...selected().map(({part,key,label}) => `${part.name} ${part.number}（${label}）× ${order[key]}`), memo.trim()].join('\n');
  if (copy) {
    try {
      await navigator.clipboard.writeText(text);
      message('已复制，可粘贴给销售人员');
    } catch {
      show('手动复制询价单', '<p>浏览器无法自动复制，请复制下方清单。</p><textarea aria-label="清单内容" readonly rows="9"></textarea>');
      find('#panel textarea').value = text;
      find('#panel textarea').select();
    }
  } else {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\ufeff', text], {type:'text/plain;charset=utf-8'}));
    link.download = '拓岩机械-配件询价单.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
}
function openPanel(type) {
  if (type === 'brands') {
    show('按品牌查找配件', `<p>${makers.length} 个品牌 · ${modelsByMaker.flat().length} 款机型，选择品牌或具体机型。</p>` + makers.map((name, index) => {
      const buttons = modelsByMaker[index].map(code => `<button data-maker="${index}" data-model="${code}">${code}</button>`).join('');
      return `<button class="maker" data-maker="${index}"><b>${name} ${aliases[index].split(' ')[0]}</b><small>全部 ${modelsByMaker[index].length} 款机型 →</small></button><div class="models">${buttons}</div>`;
    }).join('') + '<button class="maker" data-maker="general">通用油品及物料 <small>按规格选购 →</small></button>');
  } else if (type === 'about') {
    show('关于拓岩机械', `<p>拓岩机械面向挖掘机机主、维修厂和工程队，提供液压系统、发动机、底盘、工作装置、电气系统及保养配件的选型与询价服务。</p><p>找不到零件号？请记录机器型号、序列号和旧件上的标记，将这些信息随询价单一并提供给销售人员。</p><small class="hint">本站为设计样站，品牌和商品仅作选型展示，不代表原厂授权或现货承诺。</small><div class="actions"><button class="primary" data-open="help">快速询价</button></div>`);
  } else quote(type === 'help');
}
function toggleMenu(open) {
  menu.classList.toggle('open', open);
  find('#toggle').setAttribute('aria-expanded', open);
}
function highlightSection() {
  const guideVisible = find('#guide').getBoundingClientRect().top < innerHeight * .56;
  const catalogVisible = find('#categories').getBoundingClientRect().top <= 120;
  const target = guideVisible ? '#guide' : catalogVisible ? '#categories' : '#home';
  for (const link of menu.querySelectorAll('a')) {
    if (link.hash === target) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);
highlightSection();
document.addEventListener('keydown', event => { if (event.key === 'Escape') toggleMenu(false); });
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  toggleMenu(button?.id === 'toggle' && !menu.classList.contains('open'));
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  }
  if (!button) return;
  const data = button.dataset;
  if (button.id === 'dismiss') dialog.close();
  if (button.id === 'copy' || button.id === 'download') exportQuote(button.id === 'copy');
  if (data.open) openPanel(data.open);
  if (data.detail) detail(parts[data.detail]);
  if (data.slide) changeSlide(Number(data.slide));
  if (data.offset) changeSlide(activeSlide + Number(data.offset));
  if (data.group) browse('', data.group);
  if (data.maker) browse('', '', data.maker, false, data.model);
  if (data.query !== undefined) browse(data.query, '', '', button.id === 'catalog-action' && !filters.hidden);
  if (data.add !== undefined) {
    const part = parts[data.add];
    const code = dialog.open ? find('#quote-model')?.value : matchingModel(part);
    const key = part.models.length > 1 && code ? `${part.number}|${code}` : part.number;
    if (order[key] >= 999) return message('单款配件最多添加 999 件');
    order[key] = (order[key] || 0) + 1;
    save();
    dialog.close();
    message('已加入询价单', true);
  }
  if (data.minus || data.plus || data.remove) {
    const key = data.minus ?? data.plus ?? data.remove;
    if (data.remove) delete order[key];
    else order[key] += data.plus ? 1 : -1;
    save();
    const scroll = dialog.scrollTop;
    quote();
    dialog.scrollTop = scroll;
  }
});
