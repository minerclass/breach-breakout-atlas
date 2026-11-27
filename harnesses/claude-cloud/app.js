"use strict";
/* ---------- helpers ---------- */
const $ = (s,el=document)=>el.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const laneVar = l => "--l-"+l;
const toMs = iso => { const [y,m,d]=iso.split("-").map(Number); return Date.UTC(y,m-1,d); };
const D0 = toMs(META.windowStart), D1 = toMs(META.windowEnd);
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function fmt(x){ if(!x) return "—"; const [y,m,d]=x.d.split("-").map(Number); return x.p==="month" ? MONTHS[m-1]+" "+y : MONTHS[m-1]+" "+d+", "+y; }
function lagDays(e){ if(!e.occ||!e.disc) return null; return Math.round((toMs(e.disc.d)-toMs(e.occ.d))/864e5); }
function lagText(e){ const n=lagDays(e); if(n===null) return "—"; const pre=e.occ.p==="month"?"~":""; return n===0?"same day":pre+n+(n===1?" day":" days"); }
function svgEl(tag,attrs,parent){ const n=document.createElementNS(NS,tag); for(const k in attrs) n.setAttribute(k,attrs[k]); if(parent) parent.appendChild(n); return n; }
function srcLinks(ids){ return ids.map(id=>{const s=SOURCES[id]; return s?`<a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t.split(" · ")[0])}</a>`:"";}).join(""); }

/* ---------- state ---------- */
const state = { lanes:new Set(LANE_ORDER), status:"all", q:"", sel:"canvas" };
function visible(e){
  if(!state.lanes.has(e.lane)) return false;
  if(state.status!=="all" && e.status!==state.status) return false;
  if(state.q){
    const hay=[e.title,e.where,e.what,e.actor,e.lab,(e.confirmed||[]).join(" "),(e.claimed||[]).join(" ")].join(" ").toLowerCase();
    if(!hay.includes(state.q)) return false;
  }
  return true;
}

/* ---------- chips ---------- */
function buildChips(){
  const box=$("#lane-chips");
  LANE_ORDER.forEach(l=>{
    const n=EVENTS.filter(e=>e.lane===l).length;
    const b=document.createElement("button");
    b.className="chip"; b.style.setProperty("--c",`var(${laneVar(l)})`);
    b.setAttribute("aria-pressed","true"); b.dataset.lane=l;
    b.innerHTML=`<i aria-hidden="true"></i>${LANES[l].short} <span class="n">${n}</span>`;
    b.addEventListener("click",()=>{
      if(state.lanes.has(l)){ if(state.lanes.size===1) return; state.lanes.delete(l); b.setAttribute("aria-pressed","false"); }
      else { state.lanes.add(l); b.setAttribute("aria-pressed","true"); }
      renderAll();
    });
    box.appendChild(b);
  });
}

/* ---------- findings ---------- */
function buildFinds(){
  const ai=EVENTS.filter(e=>e.lane==="ai" && e.status!=="eval");
  const mis=ai.filter(e=>e.rung==="misconfig").length;
  const edu=EVENTS.filter(e=>["k12","vendor","higher"].includes(e.lane));
  const longest=ai.filter(e=>lagDays(e)!==null).sort((a,b)=>lagDays(b)-lagDays(a))[0];
  const tiles=[
    {k:ai.length, p:`<b>AI incidents</b> in which a model acted on real systems or people outside its test. ${mis} trace to an environment left open by mistake.`, s:"Sheet 02"},
    {k:"~"+Math.round(lagDays(longest)/30)+" mo", p:`<b>Longest silence.</b> ${esc(longest.title)} breached a third party in ${fmt(longest.occ)}; the public heard ${fmt(longest.disc)}.`, s:"Sheet 04"},
    ...HEADLINES,
    {k:edu.length, p:`<b>Education entries</b> here: ${EVENTS.filter(e=>e.lane==="k12").length} districts, ${EVENTS.filter(e=>e.lane==="vendor").length} vendors, ${EVENTS.filter(e=>e.lane==="higher").length} universities. ${edu.filter(e=>e.status==="partial").length} carry attacker claims nobody has verified.`, s:"Sheet 03"}
  ];
  $("#finds").innerHTML=tiles.map(t=>`<div class="find"><span class="k">${t.k}</span><p>${t.p}</p><span class="s">${esc(t.s)}</span></div>`).join("");
}

/* ---------- timeline ---------- */
function renderTimeline(){
  const svg=$("#timeline"); [...svg.querySelectorAll(":scope > :not(title)")].forEach(n=>n.remove());
  const W=900, L=104, R=16, T=26, inner=W-L-R;
  const x=ms=>L+(ms-D0)/(D1-D0)*inner;
  const lanes=LANE_ORDER.filter(l=>state.lanes.has(l));
  const rowH=17, pad=12;
  // pack each lane
  const layout={}; let y=T;
  lanes.forEach(l=>{
    const evs=EVENTS.filter(e=>e.lane===l && visible(e)).map(e=>{
      const xd=x(toMs(e.disc.d)), xo=e.occ?x(toMs(e.occ.d)):xd;
      return {e,xo,xd,a:Math.min(xo,xd)-7,b:Math.max(xo,xd)+7};
    }).sort((p,q)=>p.a-q.a);
    const rows=[];
    evs.forEach(v=>{ let r=rows.findIndex(end=>v.a>end+4); if(r<0){rows.push(0); r=rows.length-1;} rows[r]=v.b; v.row=r; });
    const h=Math.max(1,rows.length)*rowH+pad*2;
    layout[l]={y,h,evs}; y+=h;
  });
  const H=y+8;
  svg.setAttribute("viewBox",`0 0 ${W} ${H}`); svg.setAttribute("width",W); svg.setAttribute("height",H);
  svg.style.minWidth="760px"; svg.style.width="100%"; svg.style.height="auto";
  // month grid
  for(let dt=new Date(D0); dt.getTime()<=D1; dt.setUTCMonth(dt.getUTCMonth()+1)){
    const ms=dt.getTime(), xx=x(ms);
    svgEl("line",{x1:xx,x2:xx,y1:T-6,y2:H-6,class:"grid"},svg);
    if(ms<D1){ const t=svgEl("text",{x:xx+4,y:T-10,class:"tk"},svg); t.textContent=MONTHS[dt.getUTCMonth()]+(dt.getUTCMonth()===0?" "+dt.getUTCFullYear():""); }
  }
  // lanes
  lanes.forEach(l=>{
    const {y:ly,h,evs}=layout[l];
    svgEl("line",{x1:0,x2:W,y1:ly,y2:ly,class:"lane-rule"},svg);
    const lt=svgEl("text",{x:4,y:ly+18,"font-size":"12","font-weight":"700"},svg); lt.textContent=LANES[l].short;
    const lc=svgEl("text",{x:4,y:ly+32,class:"tk"},svg); lc.textContent=evs.length+(evs.length===1?" entry":" entries");
    const col=`var(${laneVar(l)})`;
    evs.forEach(v=>{
      const e=v.e, cy=ly+pad+v.row*rowH+rowH/2;
      const g=svgEl("g",{class:"mk"+(state.sel===e.id?" sel":""),tabindex:"0",role:"button","data-id":e.id,
        "aria-label":`${e.title}. ${LANES[e.lane].name}. ${e.occ?"Began "+fmt(e.occ)+". ":""}Disclosed ${fmt(e.disc)}.`},svg);
      const tt=svgEl("title",{},g); tt.textContent=`${e.title} · ${fmt(e.disc)}`;
      if(e.occ && Math.abs(v.xd-v.xo)>2){
        svgEl("line",{x1:v.xo,x2:v.xd,y1:cy,y2:cy,stroke:col,"stroke-width":"2","stroke-dasharray":e.occ.p==="month"?"3 3":"","opacity":".85"},g);
        svgEl("circle",{cx:v.xo,cy,r:4.2,fill:"var(--sheet)",stroke:col,"stroke-width":"1.8"},g);
      }
      if(e.status==="eval"){
        svgEl("rect",{x:v.xd-4.5,y:cy-4.5,width:9,height:9,fill:"var(--sheet)",stroke:col,"stroke-width":"1.8",transform:`rotate(45 ${v.xd} ${cy})`,class:"dot"},g);
      } else {
        svgEl("circle",{cx:v.xd,cy,r:5.4,fill:col,class:"dot"},g);
      }
      svgEl("circle",{cx:v.xd,cy,r:8.5,class:"ring"},g);
      // invisible hit area
      svgEl("rect",{x:v.a,y:cy-8,width:v.b-v.a,height:16,fill:"transparent"},g);
      g.addEventListener("click",()=>select(e.id));
      g.addEventListener("keydown",ev=>{ if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();select(e.id);} });
    });
  });
  if(!lanes.length){ const t=svgEl("text",{x:L,y:T+20},svg); t.textContent="No lanes selected."; }
}

/* ---------- detail ---------- */
function renderDetail(){
  const e=EVENTS.find(v=>v.id===state.sel);
  const box=$("#detail");
  if(!e){ box.innerHTML=`<p class="small">Select a marker to read the entry.</p>`; return; }
  const col=`var(${laneVar(e.lane)})`;
  const labs=[e.lab,e.lab2].filter(Boolean);
  const rung=e.rung?RUNGS.find(r=>r.id===e.rung):null;
  box.innerHTML=`<div class="dhead">
    <div class="pills"><span class="pill" style="--c:${col}"><i></i>${esc(LANES[e.lane].name)}</span>${labs.map(l=>`<span class="pill" style="--c:var(${LABS[l]})"><i></i>${esc(l)}</span>`).join("")}</div>
    <h3>${esc(e.title)}</h3>
    ${e.where?`<p class="small">${esc(e.where)}</p>`:""}
    <div class="when"><span>Began / detected: ${fmt(e.occ)}</span><span>First public acknowledgment: ${fmt(e.disc)}</span><span>Gap: ${lagText(e)}</span></div>
    <span class="status ${e.status}">${esc(STATUS[e.status])}</span></div>
    <div class="dcols"><p>${esc(e.what)}</p>
    ${rung?`<p class="small"><b>${esc(rung.lv)} · ${esc(rung.name)}.</b> Told to escape: ${esc(e.instructed)}. Reached real systems: ${esc(e.real)}.</p>`:""}
    <div><p class="lbl">Confirmed</p><ul>${e.confirmed.map(c=>`<li>${esc(c)}</li>`).join("")}</ul></div>
    ${e.claimed.length?`<div class="claimbox"><p class="lbl">Claimed, unverified</p><ul>${e.claimed.map(c=>`<li>${esc(c)}</li>`).join("")}</ul></div>`:""}
    <p class="small"><b>Scale:</b> ${esc(e.scale)} · <b>Actor:</b> ${esc(e.actor)}</p>
    <div class="src"><p class="lbl">Sources</p>${e.src.map(id=>{const s=SOURCES[id];return `<a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t)}</a>`;}).join("")}</div></div>`;
}
function select(id,scroll){
  state.sel=id;
  document.querySelectorAll("#timeline .mk").forEach(g=>g.classList.toggle("sel",g.dataset.id===id));
  renderDetail();
  if(scroll){ const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches; $("#detail").scrollIntoView({behavior:reduce?"auto":"smooth",block:"center"}); }
}

/* ---------- ladder ---------- */
function renderLadder(){
  const box=$("#ladder-rungs"); box.innerHTML="";
  RUNGS.forEach(r=>{
    const evs=EVENTS.filter(e=>e.lane==="ai" && e.rung===r.id && visible(e));
    const row=document.createElement("div"); row.className="rung";
    row.innerHTML=`<div class="rl"><span class="lv">${r.lv}</span><b>${esc(r.name)}</b><span>${esc(r.desc)}</span></div><div class="rc"></div>`;
    const rc=$(".rc",row);
    if(!evs.length) rc.innerHTML=`<span class="small">No entries match the current filters.</span>`;
    evs.forEach(e=>{
      const b=document.createElement("button"); b.className="mchip";
      b.style.setProperty("--c",`var(${LABS[e.lab]})`);
      b.innerHTML=`${esc(e.title)}<small>${esc(e.lab)}${e.lab2?" + "+esc(e.lab2):""} · disclosed ${fmt(e.disc)}</small>`;
      b.addEventListener("click",()=>select(e.id,true));
      rc.appendChild(b);
    });
    box.appendChild(row);
  });
  $("#lab-legend").innerHTML=Object.keys(LABS).map(l=>`<span><i style="width:10px;height:10px;border-radius:2px;display:inline-block;background:var(${LABS[l]})"></i>${esc(l)}</span>`).join("");
  // table
  const tb=$("#ai-table tbody"); tb.innerHTML="";
  EVENTS.filter(e=>e.lane==="ai").sort((a,b)=>toMs((a.occ||a.disc).d)-toMs((b.occ||b.disc).d)).forEach(e=>{
    const tr=document.createElement("tr"); if(!visible(e)) tr.className="hidden";
    const rung=RUNGS.find(r=>r.id===e.rung);
    tr.innerHTML=`<td>${esc(e.title)}</td><td>${esc(e.lab)}${e.lab2?" · "+esc(e.lab2):""}</td><td class="v">${fmt(e.occ)}</td><td class="v">${fmt(e.disc)}</td><td class="v">${lagText(e)}</td><td>${esc(rung.name)}</td><td class="${e.instructed==="Yes"?"yes":"no"}">${esc(e.instructed)}</td><td class="${e.real==="No"?"no":"yes"}">${esc(e.real)}</td><td>${esc(e.discBy)}</td>`;
    tb.appendChild(tr);
  });
}

/* ---------- cards ---------- */
function renderCards(){
  const evs=EVENTS.filter(e=>e.lane!=="ai" && visible(e)).sort((a,b)=>toMs(b.disc.d)-toMs(a.disc.d));
  $("#card-count").textContent=evs.length+" entries shown";
  const box=$("#cards");
  if(!evs.length){ box.innerHTML=`<p class="empty">No school, vendor or campus entries match the current filters.</p>`; return; }
  box.innerHTML=evs.map(e=>`
    <article class="card" style="--c:var(${laneVar(e.lane)})">
      <div class="ct"><span class="pill" style="--c:var(${laneVar(e.lane)})"><i></i>${esc(LANES[e.lane].short)}</span><span class="date">${fmt(e.disc)}</span></div>
      <h3>${esc(e.title)}</h3>
      <p class="where">${esc(e.where)}</p>
      <span class="status ${e.status}">${esc(STATUS[e.status])}</span>
      <p>${esc(e.what)}</p>
      <div><p class="lbl">Confirmed</p><ul>${e.confirmed.map(c=>`<li>${esc(c)}</li>`).join("")}</ul></div>
      ${e.claimed.length?`<div class="claimbox"><p class="lbl">Claimed, unverified</p><ul>${e.claimed.map(c=>`<li>${esc(c)}</li>`).join("")}</ul></div>`:""}
      <p class="small"><b>Scale:</b> ${esc(e.scale)} · <b>Actor:</b> ${esc(e.actor)} · <b>Gap:</b> ${lagText(e)}</p>
      <div class="src">${srcLinks(e.src)}</div>
      <button class="open" data-id="${e.id}">Show on the timeline ↑</button>
    </article>`).join("");
  box.querySelectorAll("button.open").forEach(b=>b.addEventListener("click",()=>select(b.dataset.id,true)));
}

/* ---------- lag chart ---------- */
function renderLag(){
  const svg=$("#lagchart"); [...svg.querySelectorAll(":scope > :not(title)")].forEach(n=>n.remove());
  const evs=EVENTS.filter(e=>e.lane!=="context" && visible(e) && lagDays(e)!==null).sort((a,b)=>lagDays(b)-lagDays(a));
  const W=900, L=290, R=70, T=22, bh=16, gap=7;
  const H=T+evs.length*(bh+gap)+24;
  svg.setAttribute("viewBox",`0 0 ${W} ${H}`); svg.setAttribute("width",W); svg.setAttribute("height",H);
  svg.style.minWidth="680px"; svg.style.width="100%"; svg.style.height="auto";
  if(!evs.length){ const t=svgEl("text",{x:20,y:40},svg); t.textContent="No entries with both dates match the current filters."; return; }
  const max=Math.max(...evs.map(lagDays),30);
  const sx=d=>L+d/max*(W-L-R);
  [0,30,60,90,120,180,240].filter(d=>d<=max).forEach(d=>{
    svgEl("line",{x1:sx(d),x2:sx(d),y1:T-6,y2:H-18,class:"grid"},svg);
    const t=svgEl("text",{x:sx(d),y:H-4,class:"tk","text-anchor":"middle"},svg); t.textContent=d+"d";
  });
  evs.forEach((e,i)=>{
    const y=T+i*(bh+gap), n=lagDays(e), col=`var(${laneVar(e.lane)})`;
    const g=svgEl("g",{class:"mk",tabindex:"0",role:"button","aria-label":`${e.title}: ${lagText(e)} from start to public acknowledgment`},svg);
    const lab=svgEl("text",{x:L-10,y:y+bh-4,"text-anchor":"end","font-size":"12.5","font-weight":"600"},g); lab.textContent=e.title.length>38?e.title.slice(0,36)+"…":e.title;
    svgEl("rect",{x:L,y,width:Math.max(2,sx(n)-L),height:bh,fill:col,rx:2,opacity:e.occ.p==="month"?".6":"1"},g);
    const v=svgEl("text",{x:sx(n)+6,y:y+bh-4,class:"tk"},g); v.textContent=lagText(e);
    g.addEventListener("click",()=>select(e.id,true));
    g.addEventListener("keydown",ev=>{ if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();select(e.id,true);} });
  });
}

/* ---------- quarterly chart ---------- */
function renderQuarters(){
  const svg=$("#qchart"); [...svg.querySelectorAll(":scope > :not(title)")].forEach(n=>n.remove());
  const W=520, H=300, L=40, B=40, T=24, R=12;
  svg.setAttribute("viewBox",`0 0 ${W} ${H}`); svg.setAttribute("width",W); svg.setAttribute("height",H);
  svg.style.minWidth="420px"; svg.style.width="100%"; svg.style.height="auto";
  const max=80, sy=v=>H-B-v/max*(H-B-T);
  [0,20,40,60,80].forEach(v=>{ svgEl("line",{x1:L,x2:W-R,y1:sy(v),y2:sy(v),class:"grid"},svg); const t=svgEl("text",{x:L-6,y:sy(v)+4,class:"tk","text-anchor":"end"},svg); t.textContent=v; });
  const bw=82, step=(W-L-R)/QUARTERS.length;
  const defs=svgEl("defs",{},svg);
  const pat=svgEl("pattern",{id:"hatch",width:"6",height:"6",patternUnits:"userSpaceOnUse",patternTransform:"rotate(45)"},defs);
  svgEl("line",{x1:0,y1:0,x2:0,y2:6,stroke:"var(--hatch)","stroke-width":"3"},pat);
  QUARTERS.forEach((q,i)=>{
    const cx=L+step*i+step/2, x0=cx-bw/2;
    if(q.k12===null){
      svgEl("rect",{x:x0,y:sy(q.total),width:bw,height:sy(0)-sy(q.total),fill:"url(#hatch)",stroke:"var(--hatch)"},svg);
    } else {
      const other=q.total-q.k12-q.higher;
      let base=0;
      [[q.k12,"--l-k12"],[q.higher,"--l-higher"],[other,"--l-context"]].forEach(([v,c])=>{
        if(v<=0) return;
        svgEl("rect",{x:x0,y:sy(base+v),width:bw,height:sy(base)-sy(base+v),fill:`var(${c})`},svg);
        if(v>=8){ const t=svgEl("text",{x:cx,y:sy(base+v/2)+4,"text-anchor":"middle","font-size":"12","font-weight":"700",fill:"var(--paper)"},svg); t.textContent=v; }
        base+=v;
      });
    }
    const tt=svgEl("text",{x:cx,y:sy(q.total)-7,"text-anchor":"middle","font-size":"14","font-weight":"800"},svg); tt.textContent=q.total;
    const ql=svgEl("text",{x:cx,y:H-B+18,"text-anchor":"middle","font-size":"13","font-weight":"700"},svg); ql.textContent=q.q+" 2026";
  });
  const lg=[["--l-k12","K-12"],["--l-higher","Higher ed"],["--l-context","Other"]];
  lg.forEach(([c,n],i)=>{ svgEl("rect",{x:L+i*110,y:H-12,width:10,height:10,fill:`var(${c})`},svg); const t=svgEl("text",{x:L+i*110+15,y:H-3,"font-size":"11.5"},svg); t.textContent=n; });
  svgEl("rect",{x:L+330,y:H-12,width:10,height:10,fill:"url(#hatch)",stroke:"var(--hatch)"},svg);
  const t2=svgEl("text",{x:L+345,y:H-3,"font-size":"11.5"},svg); t2.textContent="Not split by level";
}

/* ---------- sources ---------- */
function renderSources(){
  const used=new Set(); EVENTS.forEach(e=>e.src.forEach(s=>used.add(s))); QUARTERS.forEach(q=>used.add(q.src)); ["cmp_h1_edu","govtech_h1","dataprism"].forEach(s=>used.add(s));
  $("#srclist").innerHTML=[...used].map(id=>{const s=SOURCES[id];return `<li><a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t)}</a>${s.p?'<span class="t">primary</span>':""}${s.r?'<span class="t">opened</span>':""}</li>`;}).join("");
}

/* ---------- challenges ---------- */
function bindChallenges(){
  const fb={
    1:{right:"Right. Frontier Security found outbound HTTPS and DNS left open. The model probed, reached GitHub and read published answers. It attacked nothing, but it did leave the boundary the testers intended.",
       wrong:"Not quite. Kimi K3 cloned a public repository; it did not attack GitHub. It did reach the internet through a gap the testers had not meant to leave."},
    2:{right:"Right. Instructure confirmed names, emails, student IDs and some messages, but not the 275 million figure. Attribute the number to ShinyHunters.",
       wrong:"Not quite. The figure came from the attackers’ leak site. Report it as their claim, next to what the vendor itself confirmed."}
  };
  document.querySelectorAll(".answers").forEach(box=>{
    const q=box.dataset.q;
    box.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{
      box.querySelectorAll("button").forEach(x=>x.classList.remove("right","wrong"));
      b.classList.add(b.dataset.a);
      $("#fb-"+q).textContent=fb[q][b.dataset.a];
    }));
  });
}

/* ---------- theme ---------- */
function bindTheme(){
  const btn=$("#theme");
  const sync=()=>{ const light=document.documentElement.getAttribute("data-theme")==="light"; btn.textContent=light?"Dark":"Light"; btn.setAttribute("aria-pressed",String(light)); };
  btn.addEventListener("click",()=>{
    const next=document.documentElement.getAttribute("data-theme")==="light"?"dark":"light";
    document.documentElement.setAttribute("data-theme",next);
    try{localStorage.setItem("bba-theme",next);}catch(e){}
    sync();
  });
  sync();
}

function renderAll(){
  if(!EVENTS.some(e=>e.id===state.sel && visible(e))){ const f=EVENTS.find(visible); state.sel=f?f.id:null; }
  renderTimeline(); renderDetail(); renderLadder(); renderCards(); renderLag();
}

function renderMeta(){
  const c=fmt({d:META.checked,p:"day"});
  $("#stamp").textContent="checked "+c+" · "+EVENTS.length+" entries";
  $("#checked-meta").textContent="checked "+c;
  $("#tl-range").textContent=fmt({d:META.windowStart,p:"day"})+" – "+fmt({d:new Date(D1-864e5).toISOString().slice(0,10),p:"day"});
  $("#log").innerHTML=META.log.map(l=>`<li><span class="mono">${esc(l.date)}</span> ${esc(l.note)}</li>`).join("");
}
renderMeta(); buildChips(); buildFinds(); bindTheme(); bindChallenges(); renderSources(); renderQuarters();
$("#status-filter").addEventListener("change",ev=>{state.status=ev.target.value; renderAll();});
$("#q").addEventListener("input",ev=>{state.q=ev.target.value.trim().toLowerCase(); renderAll();});
renderAll();
