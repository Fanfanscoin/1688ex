const taskForm=document.querySelector('#taskForm');
const output=document.querySelector('#toolOutput');
const resultBody=document.querySelector('#resultBody');
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const money=value=>Number(value).toLocaleString('zh-CN',{maximumFractionDigits:2});
let copyText='';

function present(title,blocks){
  document.querySelector('#resultTitle').textContent=title;
  resultBody.innerHTML=blocks.map(block=>`<div class="result-block"><strong>${esc(block[0])}</strong><p>${esc(block[1])}</p>${block[2]?`<ul>${block[2].map(item=>`<li>${esc(item)}</li>`).join('')}</ul>`:''}</div>`).join('');
  copyText=title+'\n\n'+blocks.map(block=>block[0]+'\n'+block[1]+(block[2]?'\n'+block[2].map(x=>'· '+x).join('\n'):'')).join('\n\n');
  output.hidden=false;
  document.querySelector('#copyStatus').textContent='';
  output.scrollIntoView({behavior:'smooth',block:'start'});
}

taskForm.addEventListener('submit',event=>{
  event.preventDefault();
  const d=Object.fromEntries(new FormData(taskForm));
  switch(document.body.dataset.tool){
    case 'evidence':
      present('品牌搜索观察记录',[
        ['查询条件',`搜索词：${d.query}；平台：${d.platform}；观察日期：${d.date}。`],
        ['这次看到的展示',`位置：${d.surface}；来源链接：${d.citation}。`],
        ['公开前再核对','补记国家或地区、设备、浏览器语言与是否登录；保存完整回答和引用页面。一次观察不能代表持续排名或效果。']
      ]);break;
    case 'rfq':
      present('定制螺栓 RFQ 草稿',[
        ['零件与图纸',`零件：${d.part}；图纸版本：${d.drawing}；材料或等级：${d.material}。`],
        ['采购条件',`预计数量：${d.quantity}；交付目的地：${d.destination}；检验文件：${d.inspection||'待确认'}。`],
        ['发出前检查','补充尺寸公差、表面处理、目标交期、包装要求与图纸保密约定。要求供应商列明偏差、样件安排和报价未包含项。']
      ]);break;
    case 'travel':{
      const days=Number(d.days),people=Number(d.adults)+Number(d.children);
      const nights=Math.max(0,days-1);
      const stay=Number(d.hotel)*nights;
      const daily=Number(d.daily)*days;
      const total=Number(d.transport)+stay+daily+Number(d.other);
      present(`${d.destination}家庭出行预算`,[
        ['人数与行程',`${d.adults} 位成人、${d.children} 位儿童，${days} 天，按 ${nights} 晚住宿估算。`],
        ['费用拆分',`往返交通 ${money(d.transport)} 元；住宿 ${money(stay)} 元；餐食与活动 ${money(daily)} 元；其他 ${money(d.other)} 元。`],
        ['合计与核对',`全家合计约 ${money(total)} 元；简单平均每人约 ${money(total/people)} 元。儿童实际收费可能不同。另核对接送、门票、自费项目、价格有效期与退改条款。`]
      ]);break;
    }
    case 'visit':{
      const items=d.appointment==='booked'?['从医院官方预约记录核对时间、院区、科室与报到方式。','查看取消、改约和迟到规则。']:['从实际医院官网或官方渠道核对医院全称、院区与预约入口。','不在不明页面填写患儿资料或支付费用。'];
      if(d.location==='unknown')items.push('到院前再次核对院区地址、交通和楼栋。');
      items.push(d.visit==='return'?'按医院要求整理上次就诊和检查资料。':'按医院要求准备证件、医保凭证和已有资料。');
      present('儿童就诊准备单',[
        ['当前状态',`${d.appointment==='booked'?'已预约':'尚未预约'}；${d.visit==='return'?'复诊':'第一次到院'}；${d.location==='known'?'已核对院区':'院区待核对'}。`],
        ['逐项检查','具体要求以实际医院当前官方说明为准。',items],
        ['重要边界','这份清单不判断病情、科室或紧急程度；如需医疗帮助，请直接使用当地急救服务或实际医院官方渠道。']
      ]);break;
    }
    case 'legal':{
      const items=['确认争议发生地区，核验律师与律所执业信息。'];
      if(d.documents!=='ready')items.push('按时间顺序整理关键日期、沟通记录和已有材料。');
      if(d.fees!=='written')items.push('询问咨询、代理、其他费用及付款节点，并取得书面说明。');
      items.push('写下最想问的三个问题，确认服务范围与沟通负责人。');
      present('首次法律咨询准备单',[
        ['当前进度',`${d.stage==='before'?'正在了解咨询':d.stage==='contacted'?'已联系律师':'准备首次面谈'}；资料：${d.documents==='ready'?'已有时间线和清单':d.documents==='partial'?'只整理了部分':'尚未整理'}。`],
        ['下一步核对','将以下问题带到实际专业咨询中。',items],
        ['重要边界','这里不分析法律适用、时效或结果，也不替代律师意见。不要把姓名、证件或案情输入本样板。']
      ]);break;
    }
    case 'cosmetology':{
      const rateA=Number(d.priceA)/Number(d.hoursA),rateB=Number(d.priceB)/Number(d.hoursB);
      present('两门化妆课程基础对照',[
        [d.a,`总费用 ${money(d.priceA)} 元；有效课时 ${d.hoursA}；约 ${money(rateA)} 元/课时。`],
        [d.b,`总费用 ${money(d.priceB)} 元；有效课时 ${d.hoursB}；约 ${money(rateB)} 元/课时。`],
        ['报名前继续核对','每课时长度、实际授课教师、实操比例、材料与工具费用、补课和退费规则。单看每课时费用不能判断教学质量。']
      ]);break;
    }
    case 'machinery':{
      const gap=Number(d.siteWidth)-Number(d.machineWidth);
      const depthGap=Number(d.machineDepth)-Number(d.requiredDepth);
      present('候选设备尺寸初筛',[
        ['通道宽度',`现场 ${d.siteWidth} 毫米；设备 ${d.machineWidth} 毫米；差额 ${money(gap)} 毫米。${gap<=0?'按这两个数值，设备宽度不小于通道宽度。':'数值上设备较窄，但仍需核对转弯与安全余量。'}`],
        ['挖掘深度',`目标 ${d.requiredDepth} 米；标称最大挖深 ${d.machineDepth} 米；差额 ${money(depthGap)} 米。${depthGap<0?'标称数值低于目标。':'标称数值不低于目标，但须核对配置和现场条件。'}`],
        ['必须继续核对','地面承载、坡度、工作空间、属具、运输、设备配置和制造商技术资料。本工具不能判断安全适用性。']
      ]);break;
    }
    case 'inventory':{
      const difference=Number(d.counted)-Number(d.book);
      const amount=Math.abs(difference)*Number(d.unitPrice);
      present('库存差异初步对照',[
        ['数量差异',`系统 ${d.book}；实盘 ${d.counted}；实盘减系统为 ${money(difference)}。${difference===0?'本次输入的数量一致。':difference>0?'实盘多于系统。':'实盘少于系统。'}`],
        ['参考金额',`按输入单价估算，差异绝对值约 ${money(amount)} 元。这不是已确认损失。`],
        ['先查这些记录','核对 SKU、单位和盘点时间；再查采购入库、跨店调拨、销售退货、报损及调整单。定位原因后再改系统数。']
      ]);break;
    }
  }
});

document.querySelector('#copyResult').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(copyText);document.querySelector('#copyStatus').textContent='已复制结果。'}
  catch{document.querySelector('#copyStatus').textContent='当前浏览器不允许自动复制，请选中结果手动复制。'}
});
