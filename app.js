"use strict";
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const fmt = n => n.toLocaleString('en-GB');
const icons = {
calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
flow:'<path d="M6 3v12a4 4 0 0 0 8 0V9"/><circle cx="6" cy="19" r="2"/><circle cx="16" cy="6" r="3"/>',
shield:'<path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6Z"/>',
business:'<path d="M4 21V8h7v13M11 21V3h9v18M1 21h22M7 11v2m0 3v2m8-11h2m-2 4h2m-2 4h2"/>',
building:'<path d="m3 7 9-5 9 5ZM3 21h18M5 10v8m5-8v8m4-8v8m5-8v8"/>',
chevron:'<path d="m6 9 6 6 6-6"/>',
right:'<path d="m9 6 6 6-6 6"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>'
};
function icon(name, cls=''){return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.info}</svg>`;}
$$('[data-icon]').forEach(el => el.innerHTML=icon(el.dataset.icon));
const taskTypes=['Applicant steps','High-risk UBO tax statement','LR Terms of Service','LR identity verification'];
const taskWaiting=['Waiting for applicant','Waiting for ubo','Waiting for legal representative','Waiting for legal representative'];
const buckets=['Under 1 day','1–3 days','3–7 days','Over 7 days'];
const counts=[[31,24,38,56],[9,12,11,9],[22,19,13,9],[28,46,59,78]];
const cities=['Rotterdam','Amsterdam','Utrecht','Eindhoven','Haarlem','Delft','The Hague','Leiden'];
const firstNames=['Mart','Lotte','Sanne','Ravi','Emma','Daan','Noor','Lars','Sophie','Milan'];
const lastNames=['Bakker','de Graaf','van Dijk','Shah','Visser','Jansen','Meijer','de Vries'];
const companyNames=['Halden Logistics','Brightwater Capital','Van Dijk & Zonen','Kestrel Payments','Northbridge Studio','Meridian Ventures','Canal Commerce','Harbor Technology','Atlas Consulting','Elmstone Partners','Solstice Energy','Oakfield Trading','Bluehaven Digital','Linden Healthcare','Polder Ventures','Westhaven Group'];
const openApps=Array.from({length:220},(_,i)=>({id:`DUN-${String(10482+i).padStart(6,'0')}`,name:`${companyNames[i%companyNames.length]}${i>=16?' '+String(Math.floor(i/16)+1):''} B.V.`,city:cities[i%8],risk:i===1?'high':['low','medium','high'][i%3],business:['services','commerce','technology'][Math.floor(i/3)%3],legal:i%10===8?'nv':i%10===9?'sole':'bv',flow:i%3===2||i===1?'enhanced':'standard',person:`${firstNames[i%10]} ${lastNames[i%8]}`,tasks:[]}));
const tasks=[];
counts.forEach((row,type)=>row.forEach((count,bucket)=>{
 for(let i=0;i<count;i++){
   let index=type===3&&bucket===3?i%61:(i+type*29+bucket*17)%220;
   const age=bucket===0?.3+((i%6)/10):bucket===1?1+(i%3)*.7:bucket===2?3+(i%5)*.8:8+(i%16);
   const task={id:`task-${tasks.length+1}`,type,bucket,age:Math.round(age*10)/10,app:openApps[index]};
   if(type===3&&bucket===3&&index<4)task.age=[22,15,12,9][index];
   if(type===3&&bucket===3&&index>=4)task.age=8+(index%2);
   tasks.push(task);openApps[index].tasks.push(task);
 }
}));
const cohort=Array.from({length:2480},(_,i)=>{
 const local=i%1240,week=Math.floor(local/310)+(i>=1240?-4:0);
 return {index:local,week,risk:['low','medium','high'][i%3],business:['services','commerce','technology'][Math.floor(i/3)%3],legal:i%10===8?'nv':i%10===9?'sole':'bv',flow:i%3===2?'enhanced':'standard',businessDone:local<1215,financialDone:local<1190,partiesDone:local<1104,reviewDone:local<1091,submitted:local<1012,within7:week<3&&local<577};
});
const state={date:4,flow:'all',risk:'all',business:'all',legal:'all',selection:{type:3,bucket:3}};
const tooltips={
 elapsed:['Median elapsed time','Time from starting a step to completing it. Includes breaks, saved sessions and waiting — not only active time on screen.'],
 review:['Applicant review and confirmation','The applicant confirms the information they provided. The application is submitted for review only when all participant tasks are also complete.']
};
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function matches(a){return ['flow','risk','business','legal'].every(k=>state[k]==='all'||a[k]===state[k]);}
function isDefault(){return state.date===4&&['flow','risk','business','legal'].every(k=>state[k]==='all');}
function getCohort(){return cohort.filter(a=>a.week>=4-state.date&&matches(a));}
function median(arr){if(!arr.length)return 0;const sorted=[...arr].sort((a,b)=>a-b);return sorted[Math.floor(sorted.length/2)];}
const weeks=['6 Oct','13 Oct','20 Oct','27 Oct','3 Nov','10 Nov','17 Nov','24 Nov'];
function sparkline(kind){
 const values=kind==='completion'?[72,72,69,68,66,64.5,61,null]:kind==='time'?[4.4,4.6,4.7,4.6,5.1,5.6,5.9,6.1]:[4.3,4.4,4.4,4.5,4.4,4.5,4.6,4.5];
 const heights=kind==='completion'?[55,55,50,49,45,41,36,60]:kind==='time'?[32,35,37,35,43,49,52,55]:[31,38,38,45,38,45,53,45];
 const bars=values.map((v,i)=>{
 let desc=kind==='completion'?(v===null?'Pending — final on 8 Dec · 310 started':`${v.toFixed(1)}% submitted within 7 days${i===6?' · 194 of 318 started':''}`):kind==='time'?`${v.toFixed(1)} days · p90 ${i===6?'11.8':(v*1.98).toFixed(1)} days`:`${v.toFixed(1)} / 5 · ${[72,81,88,93,91,96,102,97][i]} responses`;
 return `<button class="sparkbar ${v===null?'pending':''}" style="--height:${heights[i]}px" data-chart-title="Week of ${weeks[i]}" data-chart-copy="${desc}" aria-label="Week of ${weeks[i]}: ${desc}"></button>`;
 }).join('');
 return `<div class="sparkline-wrap"><div class="sparkline" aria-label="Last eight weeks">${bars}</div><div class="sparkline-labels"><span>6 Oct</span><span>24 Nov</span></div><div class="sparkline-caption">${kind==='completion'?'Dashed = still within 7 days':kind==='time'?'Weekly, by start week':'Weekly, by response week'}</div></div>`;
}
function renderKpis(apps){
 const base=isDefault(),submitted=apps.filter(a=>a.submitted),eligible=apps.filter(a=>a.week<3),onTime=eligible.filter(a=>a.within7),rate=eligible.length?(100*onTime.length/eligible.length).toFixed(1):null;
 const responseCount=base?386:Math.round(submitted.length*.381),time=base?5.8:5.1+(state.risk==='high'?1.1:0)+(state.flow==='enhanced'?.6:0)+(state.date===1?.4:0);
 const previousStarted=Math.round(apps.length/1.073);
 const data=[{title:'Completed within 7 days',value:rate===null?'Pending':`${rate}%`,change:base?'<strong>▼ 2.5 pts</strong> vs 64.5%':rate===null?'Full seven-day observation pending':'<span>Observed for a full seven days</span>',kind:'completion',strip:`Started ${dateRange()} <b>${fmt(apps.length)}</b> ${base?'▲ 7.3% vs 1,156':''}`,note:eligible.length?`Completed = submitted for review. ${fmt(onTime.length)} of ${fmt(eligible.length)} applications started ${state.date===4?'3–23 Nov':state.date===2?'17–23 Nov':'6 Oct–23 Nov'}, each observed for a full 7 days.`:'This cohort is still within its seven-day observation window. It is not included in the headline rate.'},
 {title:'Median time to completion',value:submitted.length?`${time.toFixed(1)} days`:'—',change:base?'<strong>▲ 0.7 days</strong> vs 5.1 days':'Start to submission · submitted applications',kind:'time',strip:`p90 <b>${base?'11.4':(time*1.97).toFixed(1)} days</b> ${base?'▲ 1.2 vs 10.2':''}`,note:`Start → submission · submitted applications only · n = ${fmt(submitted.length)}`},
 {title:'Applicant CSAT',value:responseCount?'4.5 / 5':'—',change:base?'<strong>▲ 0.1</strong> vs 4.4':'Post-submission responses',kind:'csat',strip:`Responses <b>${fmt(responseCount)}</b> 38.1% response rate`,note:'Post-submission survey'}];
 $('#kpis').innerHTML=data.map(d=>`<article class="kpi"><h3 class="kpi-title">${d.title}</h3><div class="metric-main"><div><div class="metric-value">${d.value}</div><div class="metric-change ${d.kind==='csat'?'good':''}">${d.change}</div></div>${sparkline(d.kind)}</div><div class="kpi-strip">${d.strip}</div><p class="kpi-note">${d.note}</p></article>`).join('');
 if(!base){$$('.sparkline-wrap').forEach(el=>{el.innerHTML='<div class="sparkline-caption">Selected cohort</div>';el.style.width='auto';});}
}
function dateRange(){return state.date===4?'3–30 Nov':state.date===2?'17–30 Nov':state.date===1?'24–30 Nov':'6 Oct–30 Nov';}
function performanceRow(name,completed,reached,time,bottleneck=false,review=false,participant=false,extra=''){
 const rate=reached?100*completed/reached:0;
 return `<div class="performance-row ${bottleneck?'bottleneck':''}"><div class="row-name">${review?'<button class="info-button" data-tooltip="review" aria-label="About applicant review and confirmation">ⓘ</button>':''}${name}<span class="row-subtitle">${fmt(completed)} of ${fmt(reached)}${extra}</span></div><div class="progress-group"><div class="progress-track" role="meter" aria-label="${name} completion" aria-valuenow="${rate.toFixed(1)}" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="--progress:${rate}%"></div></div><span class="progress-label">${rate.toFixed(1)}%</span></div><div class="row-time">${time}<small>${participant?'median':'started → completed'}</small></div></div>`;
}
function renderPerformance(apps){
 const stages=[apps.length,...['businessDone','financialDone','partiesDone','reviewDone'].map(k=>apps.filter(a=>a[k]).length)];
 const names=['Business information','Financial information','UBOs and legal representatives','Applicant review and confirmation'];
 $('#applicant-rows').innerHTML=names.map((n,i)=>performanceRow(n,stages[i+1],stages[i],['12 min','48 min','1.6 h','6 min'][i],i===2,i===3)).join('');
 const ratio=stages[2]?100*stages[3]/stages[2]:0;
 $('#applicant-insight').textContent=`Lowest completion and longest elapsed time: UBOs and legal representatives (${ratio.toFixed(1)}%, median 1.6 h). All applicant steps together: median 3.1 h elapsed.`;
 const scale=apps.length/1240;
 const rows=[[497,538,'1.2 days'],[1742,1805,'0.6 days'],[1594,1805,'4.9 days']];
 $('#participant-rows').innerHTML=rows.map((r,i)=>{let reached=Math.round(r[1]*scale),done=Math.round(r[0]*scale);if(i===0&&state.risk!=='all'&&state.risk!=='high')reached=done=0;return performanceRow(taskTypes[i+1],done,reached,reached?r[2]:'—',i===2,false,true,i===0?' · high-risk only':'');}).join('');
 const waiting=apps.filter(a=>a.reviewDone&&!a.submitted).length,lr=Math.round(waiting*57/79),ubo=Math.round(waiting*14/79),terms=waiting-lr-ubo;
 $('#waiting-summary').innerHTML=`<strong>${waiting} applications have all Applicant steps complete but are waiting on participants</strong><div class="stacked-bar"><span style="width:${waiting?lr/waiting*100:0}%"></span><span style="width:${waiting?ubo/waiting*100:0}%"></span><span style="width:${waiting?terms/waiting*100:0}%"></span></div><div class="stacked-legend"><span><i class="legend-dot"></i><b>${lr}</b> LR identity verification</span><span><i class="legend-dot ubo"></i><b>${ubo}</b> UBO tax statement</span><span><i class="legend-dot terms"></i><b>${terms}</b> LR Terms of Service</span></div><p class="footnote">Grouped by each application’s oldest outstanding task</p>`;
}
function getOpenTasks(){return tasks.filter(t=>matches(t.app));}
function renderHeatmap(){
 const active=getOpenTasks(),matrix=counts.map((r,type)=>r.map((v,bucket)=>active.filter(t=>t.type===type&&t.bucket===bucket).length));
 const overdue=matrix.reduce((s,r)=>s+r[3],0);
 $('#outstanding-insight').textContent=`${overdue} tasks are over 7 days old; ${matrix[3][3]} of them are LR identity verifications.`;
 let html=`<table class="heatmap-table"><thead><tr><th scope="col">Outstanding by type</th>${buckets.map((b,i)=>`<th scope="col" class="${i===3?'overdue':''}">${b}</th>`).join('')}<th scope="col">Total</th></tr></thead><tbody>`;
 matrix.forEach((row,type)=>{html+=`<tr><td>${taskTypes[type]}<small>${taskWaiting[type]}</small></td>${row.map((n,bucket)=>{
 const bg=bucket===3?(n>40?'#c65e29':'#fbefe7'):(n>50?'#8aafb5':n>20?'#c5d9dc':'#eaf1f2'),color=bucket===3&&n>40?'white':'#292824',selected=state.selection?.type===type&&state.selection?.bucket===bucket;
 return `<td><button class="heatmap-cell" data-type="${type}" data-bucket="${bucket}" style="--cell-bg:${bg};--cell-color:${color}" aria-label="${taskTypes[type]}, ${buckets[bucket]}: ${n} tasks" aria-pressed="${selected}">${n}</button></td>`;
 }).join('')}<td>${row.reduce((a,b)=>a+b,0)}</td></tr>`;});
 html+=`</tbody><tfoot><tr><td>All outstanding</td>${buckets.map((b,i)=>`<td>${matrix.reduce((s,r)=>s+r[i],0)}</td>`).join('')}<td>${active.length}</td></tr></tfoot></table>`;
 $('#heatmap').innerHTML=html;renderList();
}
function getSelectedTasks(){return getOpenTasks().filter(t=>!state.selection||(t.type===state.selection.type&&t.bucket===state.selection.bucket));}
function selectedApplications(){const selected=getSelectedTasks(),map=new Map();selected.forEach(t=>{if(!map.has(t.app.id))map.set(t.app.id,{app:t.app,age:t.age});else map.get(t.app.id).age=Math.max(map.get(t.app.id).age,t.age);});return [...map.values()].sort((a,b)=>b.age-a.age||a.app.id.localeCompare(b.app.id));}
function applicationItem(entry){
 const {app,age}=entry,remaining=[...new Set(app.tasks.map(t=>taskTypes[t.type]))],lrCount=app.tasks.filter(t=>t.type===3).length;
 const remainingText=app.id===openApps[0].id?'LR identity verification (1 of 2)':app.id===openApps[1].id?'LR identity verification (2 of 3) · UBO tax statement':remaining.join(' · ');
 const waiting=app.id===openApps[1].id?'<span class="person-tag">Legal representative · 2 people</span><span class="person-tag ubo">UBO · Lotte de Graaf</span>':`<span class="person-tag ${remaining.length===1&&app.tasks[0].type===0?'applicant':''}">${app.tasks.some(t=>t.type===3)?'Legal representative':app.tasks.some(t=>t.type===1)?'UBO':'Applicant'} · ${escapeHtml(app.person)}</span>`;
 return `<button class="application-item" data-application="${app.id}"><span class="application-info"><span class="application-name">${escapeHtml(app.name)}</span><span class="application-location">${app.city}${app.risk==='high'?' · high risk':''}</span><span class="application-remaining">Remaining: ${remainingText}</span><span class="application-waiting">Waiting for ${waiting}</span></span><span class="application-age">${age<1?'Under 1 day':`${Math.round(age)} days`}<small>oldest task</small></span>${icon('right','item-chevron')}</button>`;
}
function renderList(){
 const entries=selectedApplications(),selected=getSelectedTasks();
 const title=state.selection?`${taskTypes[state.selection.type]} · ${buckets[state.selection.bucket].toLowerCase()}`:'All outstanding tasks';
 $('#application-list').innerHTML=`<div class="list-heading"><div><strong>${title}</strong><small>${selected.length} tasks across ${entries.length} applications · oldest first</small></div>${state.selection?`<button class="clear-button" id="clear-selection">${icon('close')}Clear</button>`:''}</div>${entries.length?entries.slice(0,4).map(applicationItem).join(''):'<div class="empty-state">No outstanding tasks match these filters.</div>'}<div class="list-footer"><span>Click an application to see every remaining requirement</span>${entries.length?`<button class="view-all" id="view-all">View all ${entries.length} →</button>`:''}</div>`;
}
function render(){const apps=getCohort();renderKpis(apps);renderPerformance(apps);renderHeatmap();$('#scope-copy').textContent=`Sections 1–3 cover applications started in the ${state.date===1?'last week':`last ${state.date} weeks`} (${dateRange()} 2026). Seven-day completion only includes applications observed for a full seven days. Section 4 shows all open applications.`;$('#reset-filters').hidden=isDefault();}
function openDialog(html){hideTooltip();$('#dialog-content').innerHTML=html;const dialog=$('#detail-dialog');if(!dialog.open)dialog.showModal();}
function dialogHeader(title,subtitle=''){return `<div class="dialog-header"><div><h2>${escapeHtml(title)}</h2>${subtitle?`<p>${escapeHtml(subtitle)}</p>`:''}</div><button class="dialog-close" aria-label="Close dialog">×</button></div>`;}
function showApplication(id){
 const app=openApps.find(a=>a.id===id);if(!app)return;
 const grouped=[...new Set(app.tasks.map(t=>t.type))];
 openDialog(`${dialogHeader(app.name,`${app.id} · ${app.city} · ${app.risk} risk`)}<div class="dialog-body"><p class="workspace-description">Every remaining requirement for this application. The application can be submitted after all requirements are complete.</p>${grouped.map(type=>{const task=app.tasks.filter(t=>t.type===type).sort((a,b)=>b.age-a.age)[0];return `<div class="detail-task"><div><strong>${taskTypes[type]}</strong><p>${taskWaiting[type]} · ${escapeHtml(app.person)}</p><p>${app.tasks.filter(t=>t.type===type).length} outstanding · oldest request ${Math.round(task.age)||'less than 1'} day${Math.round(task.age)!==1?'s':''} ago</p></div><span class="task-status">Outstanding</span></div>`;}).join('')}<div class="detail-task"><div><strong>Business information</strong><p>Applicant information received</p></div><span class="task-status done">Complete</span></div><div class="dialog-actions"><button class="secondary-button dialog-close-text">Close</button><button class="primary-button" data-reminder="${app.id}">Preview reminder</button></div></div>`);
}
function showAll(){const entries=selectedApplications();openDialog(`${dialogHeader('Affected applications',`${entries.length} applications · oldest outstanding task first`)}<input class="all-apps-search" id="application-search" aria-label="Search applications" placeholder="Search by business name or city…"><div class="all-apps-scroll" id="all-apps">${entries.map(applicationItem).join('')}</div>`);$('#application-search').addEventListener('input',e=>{const q=e.target.value.toLowerCase();const found=entries.filter(x=>(x.app.name+' '+x.app.city+' '+x.app.id).toLowerCase().includes(q));$('#all-apps').innerHTML=found.length?found.map(applicationItem).join(''):'<div class="empty-state">No applications found.</div>';});}
let toastTimer;
function toast(message){$('#toast').textContent=message;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,4200);}
function showTooltip(target){
 const content=target.dataset.tooltip?tooltips[target.dataset.tooltip]:[target.dataset.chartTitle,target.dataset.chartCopy];if(!content)return;
 const tip=$('#tooltip');tip.innerHTML=`<strong>${escapeHtml(content[0])}</strong>${escapeHtml(content[1])}`;tip.hidden=false;
 const r=target.getBoundingClientRect(),width=tip.offsetWidth,height=tip.offsetHeight;
 tip.style.left=`${Math.max(12,Math.min(window.innerWidth-width-12,r.left+r.width/2-width/2))}px`;
 tip.style.top=`${r.top>height+16?r.top-height-12:Math.min(window.innerHeight-height-12,r.bottom+12)}px`;
 target.setAttribute('aria-describedby','tooltip');
}
function hideTooltip(){$('#tooltip').hidden=true;$$('[aria-describedby="tooltip"]').forEach(el=>el.removeAttribute('aria-describedby'));}
document.addEventListener('mouseover',e=>{const el=e.target.closest('[data-tooltip],[data-chart-title]');if(el)showTooltip(el);});
document.addEventListener('mouseout',e=>{if(e.target.closest('[data-tooltip],[data-chart-title]'))hideTooltip();});
document.addEventListener('focusin',e=>{if(e.target.matches('[data-tooltip],[data-chart-title]'))showTooltip(e.target);});
document.addEventListener('focusout',hideTooltip);window.addEventListener('scroll',hideTooltip,{passive:true});window.addEventListener('resize',hideTooltip);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTooltip();});
$$('.filters select').forEach(el=>el.addEventListener('change',()=>{state[el.id.replace('-filter','')]=el.id==='date-filter'?Number(el.value):el.value;render();}));
$('#reset-filters').addEventListener('click',()=>{$$('.filters select').forEach(el=>el.selectedIndex=0);Object.assign(state,{date:4,flow:'all',risk:'all',business:'all',legal:'all'});render();});
document.addEventListener('click',e=>{
 const cell=e.target.closest('.heatmap-cell');if(cell){state.selection={type:+cell.dataset.type,bucket:+cell.dataset.bucket};renderHeatmap();return;}
 if(e.target.closest('#clear-selection')){state.selection=null;renderHeatmap();return;}
 if(e.target.closest('#view-all')){showAll();return;}
 const application=e.target.closest('[data-application]');if(application){showApplication(application.dataset.application);return;}
 if(e.target.closest('.dialog-close,.dialog-close-text')){$('#detail-dialog').close();return;}
 const reminder=e.target.closest('[data-reminder]');if(reminder){const app=openApps.find(a=>a.id===reminder.dataset.reminder);openDialog(`${dialogHeader('Reminder preview',app.name)}<div class="dialog-body"><p class="workspace-description">Hi ${escapeHtml(app.person.split(' ')[0])},<br><br>There are still outstanding requirements for ${escapeHtml(app.name)}. Please return to your secure onboarding link to complete your assigned tasks.<br><br>Thank you.</p><p class="footnote">This is a demo preview. No message will be sent.</p><div class="dialog-actions"><button class="primary-button" data-back-application="${app.id}">Back to application</button></div></div>`);return;}
 const back=e.target.closest('[data-back-application]');if(back){showApplication(back.dataset.backApplication);return;}
 const nav=e.target.closest('[data-nav]');if(nav&&nav.dataset.nav!=='Onboarding analytics'){if(nav.dataset.nav==='Applications'){state.selection=null;renderHeatmap();$('.outstanding-panel').scrollIntoView({behavior:'smooth',block:'start'});showAll();}else openDialog(`${dialogHeader(nav.dataset.nav)}<div class="dialog-body"><p class="workspace-description">This prototype focuses on onboarding analytics. ${escapeHtml(nav.dataset.nav)} is part of the wider Duna workspace.</p><div class="dialog-actions"><button class="primary-button dialog-close-text">Back to analytics</button></div></div>`);return;}
 if(e.target.closest('#profile'))openDialog(`${dialogHeader('Onboarding workspace','OM · Operations Manager')}<div class="dialog-body"><p class="workspace-description">An interactive dashboard prototype for understanding onboarding completion, finding bottlenecks and following up on outstanding work.</p><span class="workspace-label">Data</span><div class="workspace-value">Illustrative data · 1 December 2026</div><span class="workspace-label">Scope</span><div class="workspace-value">Business onboarding · The Netherlands</div><p class="footnote">Filters update the sample cohorts. Outstanding tasks ignore the start date filter and respect risk, flow, business type and legal form filters.</p></div>`);
 const info=e.target.closest('[data-tooltip]');if(info)showTooltip(info);
});
$('#detail-dialog').addEventListener('click',e=>{if(e.target===$('#detail-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
render();
