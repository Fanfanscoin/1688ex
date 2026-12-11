const form=document.querySelector('#planForm');
const result=document.querySelector('#planResult');
let planText='';

const goals={
  report:{name:'工作报表',project:'完成一份可复查的订单周报',focus:'重点练习订单去重、产品汇总和核对总数。'},
  career:{name:'转岗探索',project:'完成一页数据分析小作品',focus:'重点练习提出问题、解释图表和写出数据局限。'},
  business:{name:'经营分析',project:'完成一页产品销售观察',focus:'重点练习按产品比较订单与数量，并记录退货等未覆盖信息。'}
};
const titles=['看懂并检查数据','完成一次汇总','做一张能解释的图','写出一页结论'];
const baseTasks=[
  '用公开体验课的订单表识别字段、重复记录和空值。保留原表与修改后的版本。',
  '按产品统计订单笔数与销售件数，核对去重前后的总数。',
  '选择一个明确问题做图，写清时间范围、单位和数据来源。',
  '把问题、处理方法、图表、结论与还不能确定的地方写在一页里。'
];
const practice={2:'建议每周约 30 分钟看说明、90 分钟动手；没完成就顺延，不压缩核对步骤。',4:'建议每周约 1 小时看说明、2 小时练习、1 小时回看和修正。',6:'建议每周约 1 小时看说明、3 小时练习、2 小时尝试另一份数据并复查。'};

function generatePlan(){
  const data=Object.fromEntries(new FormData(form));
  const goal=goals[data.goal];
  const levelNote=data.level==='new'?'你目前只会基础输入，第一周先补筛选、排序和求和；如果需要，可把整条路径延长。':'你已会基本表格操作，可以把更多时间放在核对结果和解释结论。';
  const weekly=baseTasks.map((task,index)=>({title:titles[index],task:index===3?`${task} 最终目标：${goal.project}。`:task}));
  document.querySelector('#planTitle').textContent=`${goal.name} · 四周练习计划`;
  document.querySelector('#planIntro').textContent=`${goal.focus} ${levelNote} 每周约 ${data.hours} 小时。`;
  document.querySelector('#planWeeks').innerHTML=weekly.map((week,index)=>`<div class="week"><strong>第 ${index+1} 周</strong><h3>${week.title}</h3><p>${week.task} ${practice[data.hours]}</p></div>`).join('');
  planText=`${goal.name} · 四周练习计划\n目标：${goal.project}\n${goal.focus}\n${levelNote}\n每周时间：约 ${data.hours} 小时\n\n`+weekly.map((week,index)=>`第 ${index+1} 周｜${week.title}\n${week.task}\n${practice[data.hours]}`).join('\n\n')+'\n\n本计划为数据分析学习台样板站的公开练习建议，请按实际进度调整。';
  result.hidden=false;
  document.querySelector('#copyStatus').textContent='';
  result.scrollIntoView({behavior:'smooth',block:'start'});
}

form.addEventListener('submit',event=>{event.preventDefault();generatePlan()});
document.querySelector('#copyPlan').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(planText);document.querySelector('#copyStatus').textContent='计划已复制。'}
  catch{document.querySelector('#copyStatus').textContent='当前浏览器不允许自动复制，请选中计划文字后手动复制。'}
});
const requestedGoal=new URLSearchParams(location.search).get('goal');
if(requestedGoal&&goals[requestedGoal]){form.elements.goal.value=requestedGoal;generatePlan()}
