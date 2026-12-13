// Coordinates use a fixed SVG viewport. A supplier sits near its primary provider.
// Secondary links cross clusters. Their dashed stroke indicates inferred evidence.
function network(){
 const svg=$('map'),xy={},groups=rows.filter(x=>!x.deps.length),children=x=>rows.filter(y=>y.deps.some(e=>e.id===x.id))
 const focus=new Set([id,...children(current[id]).map(d=>d.id),...current[id].deps.map(e=>e.id)])
 const positions=[[219,137],[685,137],[219,385],[685,385]]
 let backdrop='',links='',dots='',labels=''
 const ring=(x,y,r,c,style='')=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" fill="none" ${style}/>`
 groups.forEach((g,i)=>{
   let [x,y]=positions[i];xy[g.id]=[x,y]
   let members=rows.filter(d=>d.deps[0]?.id===g.id)
   members.forEach((d,j)=>{
     let t=2*Math.PI*(j+.35)/members.length+i*.47
     xy[d.id]=[x+Math.cos(t)*(j%2?181:149),y+Math.sin(t)*(j%2?112:87)]
   })
   backdrop+=`<ellipse cx="${x}" cy="${y}" rx="181" ry="112" fill="none" stroke="#2c4765" stroke-dasharray="3 6"/>`
   links+=`<path d="M452 261 Q${x} 261 ${x} ${y}" fill="none" stroke="#426885" stroke-width="2"/>`
 })
 for(const d of rows){
   const [x,y]=xy[d.id],v=current[d.id],hot=focus.has(d.id),chosen=d.id===id,hub=!d.deps.length
   if(isolate&&!hot)continue
   const changed=trial&&base[d.id].risk-v.risk>1e-8
   const c=tone(v.risk),r=hub?20:chosen?12:8
   for(const e of d.deps){
    const [a,b]=xy[e.id],active=chosen||e.id===id
    if(isolate&&!active)continue
    const line='M'+a+' '+b+' Q'+(a+x)/2+' '+((b+y)/2+(a-x)*.09)+' '+x+' '+y
    links+=`<path d="${line}" fill="none" stroke="${active?(changed?c:'#55d9ff'):'#577598'}" opacity="${active?.75:.4}" stroke-width="${active?1.6:1.15}" stroke-dasharray="${e.inferred?'5 5':'none'}"/>`
    if(active)links+=`<path class="beam" d="${line}" stroke="${changed?c:'#bbf9ff'}" fill="none" stroke-width="3" stroke-dasharray="4 86"/>`
   }
   dots+=`<g class="node" tabindex="0" role="button" aria-label="${d.name}" data-key="${d.id}" transform="translate(${x} ${y})"><title>${d.name} · ${pct(v.risk)}</title>
   <circle r="${r+6}" fill="transparent"/><circle r="${r+1}" fill="${c}" opacity=".42" filter="url(#halo)"/>
   ${chosen||changed?ring(0,0,r+6,changed?'#52ffbf':c,'class="pulse"'):''}
   ${chosen?ring(0,0,r+7,'#72f3ff','stroke-width="2"'):''}
   <circle class="core" r="${r}" fill="${hub?'#0b1a2e':c}" stroke="${hub?c:'#e9ffff'}" stroke-width="${hub?3:.65}"/>
   <path d="${hub?'M-9 -4L0 -10L9 -4V5L0 10L-9 5Z M-9 -4L0 1L9 -4M0 1V10':v.risk>=.7?'M0 -4V1 M0 3V4':v.risk>=.4?'M-4 0H4':'M-4 0L-1 3L4 -3'}" stroke="${hub?c:'#0c2133'}" stroke-width="2" fill="none"/></g>`
   if(hub||chosen)labels+=`<text x="${Math.min(824,Math.max(80,x))}" y="${y>475?y-20:y+(hub?48:30)}" text-anchor="middle" font-size="17" font-weight="600" fill="white" stroke="#091423" stroke-width="6" paint-order="stroke" pointer-events="none">${d.name}</text>`
 }
 svg.setAttribute('viewBox',zoom?[(xy[id][0]-223),(xy[id][1]-133),446,266].join(' '):'0 0 904 522')
 svg.innerHTML=`<defs><filter id="halo" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="7"/></filter></defs>${backdrop}${links}${dots}${labels}
 <g transform="translate(452 261)">${ring(0,0,50,'#267491')}${ring(0,0,43,'#55e9ff')}<circle r="39" fill="#123550"/><path d="M-18 -8L0 -19L18 -8Z M-16 12H16 M-12 -4V8M0 -4V8M12 -4V8" fill="none" stroke="#93f4ff" stroke-width="3"/><text text-anchor="middle" y="71" fill="#bdf7ff" font-size="16" stroke="#091423" stroke-width="5" paint-order="stroke">Meridian Bank</text></g>`
 svg.querySelectorAll('.node').forEach(n=>{
   let k=n.dataset.key
   n.onclick=()=>pick(k)
   n.onkeydown=e=>{if(e.key==='Enter')pick(k)}
   n.onmouseenter=n.onfocus=()=>$('hint').textContent=current[k].name+' · '+pct(current[k].risk)
   n.onmouseleave=n.onblur=()=>$('hint').textContent=''
 })
}
