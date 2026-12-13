const $=s=>document.getElementById(s),pct=n=>(100*n).toFixed(1)+'%',tone=n=>n>=.7?'#ff7686':n>=.4?'#ffbd65':'#52e9be'
const pages=['Network','Suppliers','Timeline','Upgrade planner'],titles=['Risk network','Supplier registry','Record lifetime','Upgrade planner']
let rows=QL.seed(),id='D01',page=0,trial=false,zoom=false,isolate=false,historyStack=[],base,current,rank,H,U
const upgrade=QL.upgrade
const metric=(name,value)=>`<div class="row metric"><span>${name}</span><b>${value}</b></div>`
const btn=(name,cmd,cls='')=>`<button class="${cls}" onclick="${cmd}">${name}</button>`
const list=o=>Object.values(o).sort((a,b)=>b.risk-a.risk)
const high=o=>list(o).filter(x=>x.risk>=.7).length
function go(n){page=n;trial=false;render()}
function pick(k){id=k;go(0)}
function resetAll(){rows=QL.seed();historyStack=[];id='D01';zoom=isolate=false;$('h').value=12;$('u').value=5;go(0)}
function undo(){if(trial){trial=false}else if(historyStack.length){[rows,id]=historyStack.pop()}render()}
function accept(){historyStack.push([rows,id]);rows=upgrade(rows,id);trial=false;render()}
function render(){
 H=+$('h').value;$('u').max=Math.min(11,H);U=+$('u').value
 base=QL.calc(rows,H,U);current=trial?QL.calc(upgrade(rows,id),H,U):base
 rank=QL.plans(rows,H,U)
 $('title').textContent=titles[page]
 $('nav').innerHTML=pages.map((s,i)=>btn(s,'go('+i+')',i===page?'on':'')).join('')
 $('time').textContent=H+' years';$('range').textContent='± '+U+' years';$('year').textContent=(H-U)+'–'+(H+U)+' years out'
 const scores=list(current)
 $('summary').innerHTML=[['Network risk index',pct(QL.total(current)/60),'#fff'],['High risk',high(current)+' / 60','#ff8795'],['Mean confidence',pct(scores.reduce((s,x)=>s+x.confidence,0)/60),'#68e5f4'],['Shared providers',scores.filter(d=>d.blast>1).length,'#fff']].map(([s,v,c])=>`<div>${s}<b style="color:${c}">${v}</b></div>`).join('')
 if(page===0)mapPage()
 if(page===1||page===3)tablePage()
 if(page===2)timeline()
}
function mapPage(){
 const d=current[id],before=base[id],delta=QL.total(base)-QL.total(current)
 const count=list(current).filter(x=>x.deps.length&&x.risk<base[x.id].risk-1e-8).length
 const question=d.coverage<.65?'Which systems are missing from your cryptographic inventory?':d.age>120?'Can you provide a more recent assessment?':d.strength<.8?'Can you provide independent evidence for this assessment?':'When will long-lived records complete migration?'
 $('view').innerHTML=`<div class="grid"><section class="map"><div class="row"><div class="controls">${btn('All links','isolate=false;render()',isolate?'':'on')}${btn('Isolate','isolate=true;render()',isolate?'on':'')}</div><div class="controls">${btn(zoom?'Fit map':'Zoom in','zoom=!zoom;render()')}${btn('Find supplier','go(1)')}</div></div>
 <div class="space"><svg id="map" aria-label="Supplier dependency map"></svg><span class="hint" id="hint"></span></div>
 <div class="legend"><span style="color:#ff7686">!　High</span><span style="color:#ffbd65">−　Moderate</span><span style="color:#52e9be">✓　Low</span><span>┄　Inferred</span><span>⬡　Provider</span></div></section>
 <aside><small>${trial?'UPGRADE PREVIEW':d.deps.length?'DIRECT SUPPLIER':'SHARED PROVIDER'}</small><div><h2>${d.name}</h2><div class="muted">${d.sector} · ${d.id}</div></div>
 <div class="row"><span class="metric">Risk score</span><div class="big" style="color:${tone(d.risk)}">${trial?'<s class="muted">'+pct(before.risk)+'</s> ':''}${pct(d.risk)}</div></div>
 <div class="track"><div style="width:${pct(d.risk)};background:${tone(d.risk)}"></div></div>
 ${trial?`<div class="box good"><b>Projected network risk</b>${pct(QL.total(base)/60)} before · ${pct(QL.total(current)/60)} after</div>${metric('Direct suppliers improved',count)}${metric('Entities leaving high risk',high(base)-high(current))}${metric('Risk units saved',delta.toFixed(2))}<span class="muted">Assumes full readiness and fresh, complete evidence. Green pulses show improvements.</span>`:
 `${metric('Readiness band',pct(d.lo)+' – '+pct(d.hi))}${metric('Confidence',pct(d.confidence))}${metric(d.deps.length?'Shared providers':'Dependent suppliers',d.deps.length||d.blast)}<div class="box"><b>${d.source==='Modelled upgrade'?'Upgrade applied':'Ask the supplier'}</b>${d.source==='Modelled upgrade'?'Full readiness assumed in this scenario.':question}</div>`}
 <div class="grow"></div>${trial?btn('Apply to scenario','accept()','primary')+btn('Undo preview','undo()'):btn('Simulate upgrade','trial=true;render()','primary')+'<div class="controls">'+btn('Show maths','maths()')+btn('Edit evidence','edit()')+(historyStack.length?btn('Undo','undo()'):'')+'</div>'}</aside></div>`
 network()
}
function tablePage(){
 const plan=page===3,top=rank[0],worst=list(base)[0]
 $('view').innerHTML=`<section><div class="row"><h2>${plan?'Risk reduction per effort unit':'56 suppliers and 4 shared providers'}</h2><input id="find" type="search" placeholder="Search name, sector or ID" aria-label="Search entities"></div>
 ${plan?`<div class="pair"><div class="box"><b>Highest individual risk · ${worst.name}</b>${pct(worst.risk)} risk · ${rank.find(r=>r.id===worst.id).value.toFixed(3)} risk units saved per effort</div><div class="box good"><b>Best return · ${top.value>0?top.name:'No remaining gain'}</b>${top.removed.toFixed(2)} risk units ÷ ${top.effort} effort = ${top.value.toFixed(3)}</div></div><p>Each row tests one upgrade independently. Select a name to preview it. Applying a change recalculates the ranking.</p>`:'<p>Select a name to inspect evidence and dependencies on the map.</p>'}
 <div class="scroll"><table><thead><tr><th>Entity</th><th>Risk</th>${(plan?['Risk saved','Effort','Saved / effort']:['Confidence','Readiness','Lifetime exposure']).map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody id="body"></tbody></table></div></section>`
 $('find').oninput=()=>{
 const items=(plan?rank:list(base)).filter(v=>(v.name+' '+v.id+' '+base[v.id].sector).toLowerCase().includes($('find').value.toLowerCase()))
 $('body').innerHTML=items.map(v=>{let d=base[v.id];return `<tr><td>${btn(d.name,"pick('"+d.id+"')"+(plan?';trial=true;render()':''))}</td><td style="color:${tone(d.risk)}">${pct(d.risk)}</td>${(plan?[v.removed.toFixed(3),v.effort,v.value.toFixed(3)]:[pct(d.confidence),pct(d.lo)+' – '+pct(d.hi),pct(d.exposure)]).map(x=>'<td>'+x+'</td>').join('')}</tr>`}).join('')||'<tr><td colspan="5">No matching suppliers</td></tr>'
 };$('find').oninput()
}
function timeline(){
 const d=base[id],max=Math.max(46,d.life+d.migration)
 $('view').innerHTML=`<section><div class="row"><h2>${d.name} · ${d.migration} years to migrate</h2>${btn('Select supplier','go(1)')}${btn('Edit assumptions','edit()')}</div>
 <p>Compare three data flows at the same supplier. The cyan bar covers retention plus migration. The violet band is the assumed Q-day window. Move the sliders below to change the scenario.</p>
 ${[['Transaction logs',1],['Medical records',30],['Selected record',d.life]].map(([name,life])=>{
 let t=life+d.migration,ex=QL.clamp((t-H+U)/(2*U))
 return `<div class="box" style="margin:12px 0"><div class="row"><h3>${name}</h3><b style="color:${tone(ex)}">${pct(ex)} lifetime exposure</b></div>${life} ${life===1?"year":"years"} retained + ${d.migration} years to migrate = ${t} years<div class="timeline"><div style="left:${pct((H-U)/max)};width:${pct(2*U/max)}"></div><i style="width:${pct(t/max)}"></i></div><div class="row"><span>Today</span><span>+${max} years</span></div></div>`
 }).join('')}<p>Lifetime exposure is the fraction of the assumed Q-day window that passes before retention and migration end. All dates in the window are equally weighted. This scenario is illustrative.</p></section>`
}
function modal(title,html){$('dialog').innerHTML='<div class="row"><h2>'+title+'</h2>'+btn('Close',"$('dialog').close()")+'</div>'+html;$('dialog').showModal()}
function maths(){
 const d=base[id]
 modal(d.name,`<p>${d.source} · ${d.age} days old</p><h3>Confidence · ${pct(d.confidence)}</h3><p>Coverage ${pct(d.coverage)} × freshness ${pct(Math.exp(-d.age/365))} × strength ${pct(d.strength)}. Freshness = exp(−age in days / 365).</p>
 <h3>Readiness · ${pct(d.lo)} to ${pct(d.hi)}</h3><p>Lower bound = confidence × reported readiness (${pct(d.ready)}). Upper bound adds the unknown share, 1 − confidence. Missing evidence widens this interval.</p>
 <h3>Lifetime exposure · ${pct(d.exposure)}</h3><p>(${d.life} + ${d.migration} − ${H-U}) ÷ ${2*U}, limited to 0–100%. Direct risk = exposure × (1 − lower bound) = ${pct(d.direct)}.</p>
 <h3>Combined risk · ${pct(d.risk)}</h3><p>${d.deps.length?'1 − (1 − direct risk) '+d.deps.map(e=>'× (1 − '+e.weight+' × '+pct(base[e.id].direct)+' for '+base[e.id].name+')').join(' '):'This provider has no upstream dependencies. Its direct and combined scores match.'}</p>
 <div class="box">The network index averages all 60 scores. High risk begins at 70%, moderate at 40%. These heuristic scores are illustrative. Values shown are rounded.</div>`)
}
function edit(){
 const d=base[id]
 modal('Evidence · '+d.name,`<form id="editForm"><div class="pair">${[['ready','Reported readiness %',100],['coverage','Coverage %',100],['strength','Source strength %',100],['age','Age in days',3650],['life','Retention in years',100],['migration','Migration in years',30]].map(([k,n,m],i)=>`<label>${n}<input required name="${k}" type="number" min="0" max="${m}" value="${i<3?Math.round(d[k]*100):d[k]}"></label>`).join('')}</div><p>Manual scenario inputs replace the selected assessment for this session.</p><button class="primary">Apply evidence</button></form>`)
 $('editForm').onsubmit=e=>{e.preventDefault();let next={source:'Manual assessment'};for(let [k,v] of new FormData(e.target))next[k]=+v/(['ready','coverage','strength'].includes(k)?100:1);historyStack.push([rows,id]);rows=rows.map(x=>x.id===id?{...x,...next}:x);$('dialog').close();render()}
}
function report(){
 const actions=QL.plans(trial?upgrade(rows,id):rows,H,U)
 $('paper').innerHTML=`<h1>QuantumLens | Meridian Bank</h1><p>Synthetic scenario · ${trial?'Preview of '+base[id].name+' upgrade':'Current assessment'} · Q-day in ${H-U}–${H+U} years</p><h2>Risk index ${pct(QL.total(current)/60)} · ${high(current)} high-risk entities</h2><p>High risk starts at 70%. Modelled scores use evidence quality, record lifetimes and one tier of shared dependencies. They are illustrative estimates.</p><h2>Priority upgrades</h2><ol>${actions.filter(x=>x.value>0).slice(0,5).map(x=>'<li>'+x.name+' · '+x.value.toFixed(3)+' risk units saved per effort</li>').join('')||'No remaining gain'}</ol><table><thead><tr><th>Entity</th><th>Risk</th><th>Confidence</th><th>Exposure</th></tr></thead><tbody>${list(current).map(x=>'<tr><td>'+x.name+'</td><td>'+pct(x.risk)+'</td><td>'+pct(x.confidence)+'</td><td>'+pct(x.exposure)+'</td></tr>').join('')}</tbody></table>`;window.print()
}
$('h').oninput=$('u').oninput=render
render()
