"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ico={
 plus:'<path d="M12 5v14M5 12h14"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 edit:'<path d="m4 16-1 5 5-1L20 8l-4-4zM13 7l4 4"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4"/>',
 leaf:'<path d="M20 3C7 3 3 8 5 15s14 6 15-12ZM4 21l11-12"/>'
};
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+ico[k]+'</svg>';
const dirs=["N","NE","E","SE","S","SW","W","NW"];
const names=["North","Northeast","East","Southeast","South","Southwest","West","Northwest"];
const rad=Math.PI/180, key="sunpatch-studio-v1";
function uid(){return globalThis.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)}
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function today(){return iso(new Date())}
function sample(){return {latitude:40,date:today(),windows:[
 {id:uid(),name:"Morning nook",dir:"E",horizon:8,overhang:85},
 {id:uid(),name:"Living room",dir:"S",horizon:15,overhang:80},
 {id:uid(),name:"Quiet corner",dir:"N",horizon:5,overhang:85}
],plants:[]}}
function initial(){const s=sample();s.plants=[
 {id:uid(),name:"Pothos",min:1,max:3,window:s.windows[0].id,kind:0},
 {id:uid(),name:"Jade plant",min:4,max:6,window:s.windows[1].id,kind:1},
 {id:uid(),name:"Boston fern",min:0,max:1,window:s.windows[2].id,kind:2}];return s}
function validDate(s){return typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+"T12:00:00"))&&iso(new Date(s+"T12:00:00"))===s}
function validate(s){
 if(!s||!Number.isFinite(s.latitude)||s.latitude< -89||s.latitude>89||!validDate(s.date)||!Array.isArray(s.windows)||s.windows.length>100||!Array.isArray(s.plants)||s.plants.length>500)throw Error("Invalid studio");
 const seen=new Set();
 const windows=s.windows.map(w=>{if(!w||typeof w.id!=="string"||seen.has(w.id)||typeof w.name!=="string"||!w.name.trim()||w.name.length>60||!dirs.includes(w.dir)||!Number.isFinite(w.horizon)||!Number.isFinite(w.overhang)||w.horizon<0||w.overhang>90||w.horizon>=w.overhang)throw Error("Invalid window");seen.add(w.id);return {id:w.id,name:w.name.trim(),dir:w.dir,horizon:w.horizon,overhang:w.overhang}});
 const plants=s.plants.map(p=>{if(!p||typeof p.name!=="string"||!p.name.trim()||p.name.length>60||!Number.isFinite(p.min)||!Number.isFinite(p.max)||p.min<0||p.max>24||p.min>p.max)throw Error("Invalid plant");return {id:typeof p.id==="string"?p.id:uid(),name:p.name.trim(),min:p.min,max:p.max,window:seen.has(p.window)?p.window:"",kind:[0,1,2].includes(p.kind)?p.kind:0}});
 return {latitude:s.latitude,date:s.date,windows,plants};
}
let state,canSave=true;
try{const raw=localStorage.getItem(key);state=raw?validate(JSON.parse(raw)):initial()}catch(e){state=initial();canSave=false}
let selected=state.windows[0]?.id||"",minute=600,route="studio";
function save(){try{localStorage.setItem(key,JSON.stringify(state));canSave=true}catch(e){canSave=false}const b=$(".local-badge");if(b)b.innerHTML="<span></span> "+(canSave?"Saved on this device":"Session only")}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),3000)}
// Geometric solar position at local apparent solar time, using an approximate declination.
function solar(lat,date,minutes){
 const [y,m,d]=date.split("-").map(Number);
 const start=Date.UTC(y,0,1),n=Math.floor((Date.UTC(y,m-1,d)-start)/86400000)+1;
 const dec=23.44*rad*Math.sin(2*Math.PI*(n-81)/365.2422);
 const phi=lat*rad,h=(minutes/4-180)*rad;
 const east=-Math.cos(dec)*Math.sin(h);
 const north=Math.cos(phi)*Math.sin(dec)-Math.sin(phi)*Math.cos(dec)*Math.cos(h);
 const up=Math.sin(phi)*Math.sin(dec)+Math.cos(phi)*Math.cos(dec)*Math.cos(h);
 return {alt:Math.asin(Math.max(-1,Math.min(1,up)))/rad,az:(Math.atan2(east,north)/rad+360)%360};
}
function direct(w,s){return s.alt>w.horizon&&s.alt<w.overhang&&Math.cos((s.az-dirs.indexOf(w.dir)*45)*rad)>0}
function series(w){const pts=[];for(let m=0;m<=1440;m+=5){const s=solar(state.latitude,state.date,m);pts.push({m,...s,lit:direct(w,s)})}return pts}
function hours(w){const p=series(w);return Math.round(p.slice(0,-1).reduce((sum,x,i)=>sum+(Number(x.lit)+Number(p[i+1].lit))*2.5,0)/6)/10}
function time(m){const h=Math.floor(m/60),min=Math.round(m%60);return String(h).padStart(2,"0")+":"+String(min).padStart(2,"0")}
function chart(w){
 const pts=series(w),X=m=>52+m/1440*672,Y=a=>180-Math.max(0,a)/90*150;
 const line=pts.map((p,i)=>(i?"L":"M")+X(p.m).toFixed(2)+" "+Y(p.alt).toFixed(2)).join(" ");
 let bands="",begin=null;
 pts.forEach((p,i)=>{if(p.lit&&begin===null)begin=p.m;if(!p.lit&&begin!==null){bands+='<rect x="'+X(begin)+'" y="25" width="'+(X(p.m)-X(begin))+'" height="155" fill="#edc25f" opacity=".36"/>';begin=null}if(i===pts.length-1&&begin!==null)bands+='<rect x="'+X(begin)+'" y="25" width="'+(X(1440)-X(begin))+'" height="155" fill="#edc25f" opacity=".36"/>'});
 const s=solar(state.latitude,state.date,minute),cx=X(minute),cy=Y(s.alt);
 const grid=[0,30,60,90].map(a=>'<path d="M52 '+Y(a)+'H724" stroke="#cbd6c4" stroke-dasharray="'+(a?"4 5":"none")+'"/><text x="43" y="'+(Y(a)+4)+'" text-anchor="end">'+a+'°</text>').join("");
 const labels=[0,360,720,1080,1440].map(m=>'<text x="'+X(m)+'" y="204" text-anchor="'+(m===0?"start":m===1440?"end":"middle")+'">'+time(m)+'</text>').join("");
 return '<svg viewBox="0 0 750 222" role="img" aria-label="Sun elevation across the day; yellow bands indicate possible direct light through the selected window"><g font-family="system-ui,sans-serif" font-size="12" fill="#536a57">'+bands+grid+'<path d="'+line+' L724 180 L52 180 Z" fill="#8eaf97" opacity=".32"/><path d="'+line+'" fill="none" stroke="#436c55" stroke-width="3" stroke-linejoin="round"/><path d="M'+cx+' 25V180" stroke="#a15e24" stroke-width="1.8" stroke-dasharray="4 4"/><circle cx="'+cx+'" cy="'+cy+'" r="7" fill="#edb643" stroke="#775022" stroke-width="2"/>'+labels+'</g></svg>';
}
function readout(w){const s=solar(state.latitude,state.date,minute);return '<strong>'+time(minute)+' · '+(direct(w,s)?"Direct sun possible":s.alt<=0?"Sun below horizon":"No direct sun")+'</strong><br>Sun elevation '+Math.round(s.alt)+'° · Bearing '+Math.round(s.az)%360+'°'}
function windowCard(w){
 const h=hours(w);return '<button class="window-card '+(selected===w.id?"active":"")+'" data-select="'+esc(w.id)+'" aria-pressed="'+(selected===w.id)+'"><div class="window-head"><span class="compass">'+w.dir+'</span><div><h3>'+esc(w.name)+'</h3><p>'+names[dirs.indexOf(w.dir)]+' facing</p></div></div><div class="mini-bar"><i style="width:'+Math.min(100,h/12*100)+'%"></i></div><p><strong>'+h.toFixed(1)+' h</strong> potential direct sun</p></button>';
}
function hero(){return '<section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="spark">✳</span> THE DAYLIGHT WORKBENCH</div><h1>Find the<br>bright spot.</h1><p>Map the sun across your windows and find a happier home for every plant.</p><div class="actions"><button class="btn primary" data-action="add-window">'+icon("plus")+' Add a window</button><a class="text-link" href="#guide">How it works</a></div></div><div class="hero-art"><img src="./window-art.svg" alt="Illustrated arched window with sunlight and potted plants"></div></section>'}
function controls(){return '<div class="controls"><div class="control-group"><label for="date">Planning date</label><input id="date" type="date" value="'+state.date+'"></div><div class="control-group"><button class="chip" data-season="today">Today</button><button class="chip" data-season="summer">June solstice</button><button class="chip" data-season="winter">December solstice</button></div><div class="control-group"><label for="latitude">Latitude °</label><input id="latitude" type="number" min="-89" max="89" step=".1" value="'+state.latitude+'"><span class="hint">N + / S −</span></div></div>'}
function studio(){
 const w=state.windows.find(x=>x.id===selected)||state.windows[0];if(w)selected=w.id;
 $("#main").innerHTML=hero()+controls()+'<section class="section"><div class="section-heading"><div><div class="eyebrow">WINDOW ANALYSIS</div><h2>Daylight map</h2><p>Explore the sun path and compare your windows.</p></div></div><div class="studio-grid"><div class="panel">'+(w?'<div class="panel-title"><h3>'+esc(w.name)+'</h3><button class="btn secondary small-btn" data-edit-window="'+esc(w.id)+'">'+icon("edit")+' Edit</button></div><div id="chart" class="chart-wrap">'+chart(w)+'</div><div class="legend"><span><i class="swatch sun-swatch"></i> Direct light window</span><span><i class="swatch sky-swatch"></i> Sun elevation</span></div><label class="time-control"><span>Solar time</span><input id="time" aria-label="Solar time" type="range" min="0" max="1440" step="5" value="'+minute+'"><strong id="time-label">'+time(minute)+'</strong></label><div id="readout" class="readout">'+readout(w)+'</div>':'<div class="empty"><h3>No windows yet</h3><p>Add a window to map its light.</p><button class="btn primary" data-action="add-window">Add window</button></div>')+'</div><aside class="panel"><div class="panel-title"><h3>Your windows</h3><button class="btn secondary small-btn" data-action="add-window" aria-label="Add window">'+icon("plus")+'</button></div><div class="window-list">'+(state.windows.length?state.windows.map(windowCard).join(""):'<p class="hint">Your windows will appear here.</p>')+'</div></aside></div><p class="hint">Estimates use solar time and simplified window angles. Clouds, glass, trees and room depth can change actual light.</p></section>';
 $("#date").addEventListener("change",e=>{if(validDate(e.target.value)){state.date=e.target.value;save();studio()}});
 $("#latitude").addEventListener("change",e=>{const n=Number(e.target.value);if(e.target.value!==""&&n>=-89&&n<=89){state.latitude=n;save();studio()}else{e.target.value=state.latitude;toast("Enter a latitude from −89 to 89.")}});
 if(w)$("#time").addEventListener("input",e=>{minute=Number(e.target.value);$("#chart").innerHTML=chart(w);$("#time-label").textContent=time(minute);$("#readout").innerHTML=readout(w)});
}

function plantArt(kind){
 const bg=["#dce8cc","#f0e1b5","#dce7d7"][kind];
 let leaves="";
 if(kind===0){
  leaves='<path d="M118 99q-4-44-31-57 1 31 31 57Z" fill="#659454"/><path d="M119 97q-22-54-8-71 26 21 12 70Z" fill="#88a75b"/><path d="M122 98q5-49 34-58-2 33-31 59Z" fill="#578653"/><path d="M121 98q-1-35 20-48 8 25-17 48Z" fill="#9cb967"/><path d="m120 99-29-51m29 50-8-66m12 66 27-50" fill="none" stroke-width="1.7"/>';
 }else if(kind===1){
  leaves='<path d="M120 99V42m0 40-22-24m23 30 23-25" fill="none" stroke-width="4"/><g fill="#80a55e"><ellipse cx="109" cy="40" rx="9" ry="16" transform="rotate(-32 109 40)"/><ellipse cx="126" cy="35" rx="9" ry="16" transform="rotate(22 126 35)"/><ellipse cx="95" cy="55" rx="10" ry="15" transform="rotate(-45 95 55)"/><ellipse cx="105" cy="70" rx="10" ry="14" transform="rotate(-35 105 70)"/><ellipse cx="145" cy="57" rx="10" ry="16" transform="rotate(42 145 57)"/><ellipse cx="135" cy="78" rx="10" ry="14" transform="rotate(39 135 78)"/></g>';
 }else{
  leaves='<g fill="#6a9655">'+[-60,-40,-20,0,20,40,60].map(a=>'<g transform="rotate('+a+' 120 100)"><path d="M120 100q-10-30 0-65 12 30 0 65Z"/><path d="m120 48-7 8m7 0 8 8m-8 1-9 8m9 0 8 8m-8 0-7 8" fill="none" stroke-width="1.6"/></g>').join("")+'</g>';
 }
 return '<svg viewBox="0 0 240 145" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="240" height="145" fill="'+bg+'"/><g fill="#557652" opacity=".25"><circle cx="23" cy="30" r="2"/><circle cx="36" cy="20" r="2"/><circle cx="44" cy="36" r="2"/><circle cx="198" cy="90" r="2"/><circle cx="211" cy="101" r="2"/><circle cx="219" cy="87" r="2"/></g><ellipse cx="120" cy="132" rx="42" ry="6" fill="#42563c" opacity=".18"/><g stroke="#36533d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+leaves+'<path d="m95 100 7 28q18 8 36 0l7-28Z" fill="#cd8056"/><path d="M92 96q28-5 56 0v9q-28 6-56 0Z" fill="#e2a174"/><path d="m107 111 4 14m9-14v16m12-16-4 14" fill="none" stroke="#a76140" stroke-width="1.5"/></g></svg>';
}
function bestWindow(p){
 return state.windows.map(w=>{const h=hours(w);return {w,h,gap:h<p.min?p.min-h:h>p.max?h-p.max:0}}).sort((a,b)=>a.gap-b.gap||Math.abs(a.h-(p.min+p.max)/2)-Math.abs(b.h-(p.min+p.max)/2))[0];
}
function plantCard(p){
 const w=state.windows.find(x=>x.id===p.window),h=w?hours(w):null,b=bestWindow(p);
 const fit=w&&h>=p.min&&h<=p.max;
 return '<article class="plant-card"><div class="plant-art">'+plantArt(p.kind)+'</div><div class="plant-body"><div class="panel-title"><h3>'+esc(p.name)+'</h3><button class="icon-btn" data-edit-plant="'+esc(p.id)+'" aria-label="Edit '+esc(p.name)+'">'+icon("edit")+'</button></div><p>Target: '+p.min+'–'+p.max+' h direct sun</p><p>Current: '+(w?esc(w.name)+' · '+h.toFixed(1)+' h':"Unassigned")+'</p><span class="tag '+(fit?"":"warn")+'">'+(fit?"Within target":"Outside target")+'</span>'+(b&&!fit?'<p>Closest match: <strong>'+esc(b.w.name)+'</strong> ('+b.h.toFixed(1)+' h)</p><button class="btn secondary small-btn" data-assign="'+esc(p.id)+'" data-window="'+esc(b.w.id)+'">Assign to match</button>':"")+'</div></article>';
}
function plants(){
 $("#main").innerHTML='<div class="page-heading"><div class="eyebrow"><span class="spark">✳</span> YOUR COLLECTION</div><h1>Plant roster</h1><p>Set your preferred direct light range and compare placements for '+esc(state.date)+'.</p></div><section class="section"><div class="section-heading"><div><h2>Plants &amp; placements</h2></div><button class="btn primary" data-action="add-plant">'+icon("plus")+' Add plant</button></div>'+(state.plants.length?'<div class="plants-grid">'+state.plants.map(plantCard).join("")+'</div>':'<div class="empty"><h3>No plants yet</h3><p>Add a plant to start planning placements.</p></div>')+'</section><p class="hint">Targets are your own planning preferences. Many houseplants prefer indirect light; check the needs of your particular plant.</p>';
}
function field(label,id,control){return '<div class="field"><label for="'+id+'">'+label+'</label>'+control+'</div>'}
function windowDialog(id){
 const w=state.windows.find(x=>x.id===id);
 openDialog(w?"Edit window":"Add a window",'<form id="window-form" data-id="'+esc(w?w.id:"")+'">'+field("Window name","w-name",'<input id="w-name" name="name" required maxlength="60" value="'+esc(w?w.name:"")+'" placeholder="e.g. Kitchen window">')+field("Facing direction","w-dir",'<select id="w-dir" name="dir">'+dirs.map((d,i)=>'<option value="'+d+'" '+(w&&w.dir===d?"selected":"")+'>'+names[i]+' ('+d+')</option>').join("")+'</select>')+'<div class="field-row">'+field("Horizon angle °","horizon",'<input id="horizon" name="horizon" type="number" min="0" max="89" step="1" required value="'+(w?w.horizon:10)+'">')+field("Upper cutoff °","overhang",'<input id="overhang" name="overhang" type="number" min="1" max="90" step="1" required value="'+(w?w.overhang:90)+'">')+'</div><p class="hint">Horizon angle is the height of outdoor obstructions above the horizon. Upper cutoff models an awning or overhang; use 90° if unobstructed above.</p><div class="dialog-actions">'+(w?'<button type="button" class="btn secondary danger" data-remove-window="'+esc(w.id)+'">Remove</button>':"")+'<button type="button" class="btn secondary" data-action="close">Cancel</button><button class="btn primary">Save window</button></div></form>');
}
function plantDialog(id){
 const p=state.plants.find(x=>x.id===id);
 openDialog(p?"Edit plant":"Add a plant",'<form id="plant-form" data-id="'+esc(p?p.id:"")+'">'+field("Plant name","p-name",'<input id="p-name" name="name" required maxlength="60" value="'+esc(p?p.name:"")+'" placeholder="e.g. Rubber plant">')+field("Illustration","p-kind",'<select id="p-kind" name="kind">'+["Broad leaves","Succulent","Fern"].map((n,i)=>'<option value="'+i+'" '+(p&&p.kind===i?"selected":"")+'>'+n+'</option>').join("")+'</select>')+'<div class="field-row">'+field("Min direct hours","p-min",'<input id="p-min" name="min" type="number" min="0" max="24" step=".1" required value="'+(p?p.min:1)+'">')+field("Max direct hours","p-max",'<input id="p-max" name="max" type="number" min="0" max="24" step=".1" required value="'+(p?p.max:3)+'">')+'</div>'+field("Current window","p-window",'<select id="p-window" name="window"><option value="">Unassigned</option>'+state.windows.map(w=>'<option value="'+esc(w.id)+'" '+(p&&p.window===w.id?"selected":"")+'>'+esc(w.name)+'</option>').join("")+'</select>')+'<div class="dialog-actions">'+(p?'<button type="button" class="btn secondary danger" data-remove-plant="'+esc(p.id)+'">Remove</button>':"")+'<button type="button" class="btn secondary" data-action="close">Cancel</button><button class="btn primary">Save plant</button></div></form>');
}
function guide(){
 $("#main").innerHTML='<div class="page-heading"><div class="eyebrow"><span class="spark">✳</span> FIELD GUIDE</div><h1>How Sunpatch works</h1><p>A practical guide to planning a brighter indoor garden.</p></div><div class="guide-grid"><section class="panel"><h2>1. Map your windows</h2><p>Add each window and its outward compass direction. A phone compass can help. Estimate the angle of nearby obstructions and any overhead shade.</p></section><section class="panel"><h2>2. Set the scene</h2><p>Enter your latitude (north positive, south negative) and choose a date. The map uses local solar time: 12:00 is when the sun crosses the local meridian.</p></section><section class="panel"><h2>3. Place your plants</h2><p>Set a preferred range of direct light for each plant. The roster compares that range with your windows and suggests the closest match.</p></section><section class="panel"><h2>Understand the estimate</h2><p>The model approximates solar declination and geometric exposure at a vertical window. It ignores weather, glass transmission, room depth and complex shading. Direct sun hours do not measure indirect light or plant health. Observe the actual location before moving a sensitive plant.</p></section></div><section class="panel data-panel"><h2>Your studio data</h2><p>Plans are saved in this browser on this device. Export a backup to move your studio to another browser.</p><div class="actions"><button class="btn primary" data-action="export">'+icon("download")+' Export backup</button><button class="btn secondary" data-action="import">'+icon("upload")+' Import backup</button><input id="file" type="file" accept=".json,application/json" hidden><button class="btn secondary" data-action="samples">Restore sample studio</button></div></section>';
 $("#file").addEventListener("change",importData);
}
function exportData(){
 const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,studio:state},null,2)],{type:"application/json"}));
 const a=document.createElement("a");a.href=url;a.download="sunpatch-"+today()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Studio backup downloaded.");
}
async function importData(e){
 const f=e.target.files[0];if(!f)return;
 try{if(f.size>2000000)throw Error();const data=JSON.parse(await f.text());if(data.version!==1)throw Error();const next=validate(data.studio);
 if(!confirm("Replace this studio with the backup?"))return;state=next;selected=state.windows[0]?.id||"";save();render();toast("Studio restored.");
 }catch(err){toast("Invalid Sunpatch backup.");}finally{e.target.value=""}
}
const dialog=$("#dialog");
function openDialog(title,body){dialog.innerHTML='<div class="dialog-head"><h2 id="dialog-title">'+title+'</h2><button class="icon-btn" data-action="close" aria-label="Close dialog">'+icon("close")+'</button></div>'+body;if(!dialog.open)dialog.showModal()}
function render(){
 const hash=location.hash.slice(1);route=["studio","plants","guide"].includes(hash)?hash:"studio";
 document.querySelectorAll("[data-route]").forEach(a=>{a.classList.toggle("active",a.dataset.route===route);if(a.dataset.route===route)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 ({studio,plants,guide}[route])();
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.select){selected=d.select;studio();return}
 if(d.editWindow){windowDialog(d.editWindow);return}
 if(d.editPlant){plantDialog(d.editPlant);return}
 if(d.season){const y=state.date.slice(0,4);state.date=d.season==="today"?today():y+(d.season==="summer"?"-06-21":"-12-21");save();studio();return}
 if(d.assign){const p=state.plants.find(x=>x.id===d.assign);if(p&&state.windows.some(w=>w.id===d.window)){p.window=d.window;save();plants();toast("Plant placement updated.")}return}
 if(d.removeWindow){if(confirm("Remove this window and unassign its plants?")){state.windows=state.windows.filter(w=>w.id!==d.removeWindow);state.plants.forEach(p=>{if(p.window===d.removeWindow)p.window=""});selected=state.windows[0]?.id||"";save();dialog.close();render();toast("Window removed.")}return}
 if(d.removePlant){if(confirm("Remove this plant?")){state.plants=state.plants.filter(p=>p.id!==d.removePlant);save();dialog.close();render();toast("Plant removed.")}return}
 switch(d.action){
  case "add-window":windowDialog();break;
  case "add-plant":plantDialog();break;
  case "close":dialog.close();break;
  case "export":exportData();break;
  case "import":$("#file").click();break;
  case "samples":if(confirm("Replace all windows and plants with the sample studio?")){state=initial();selected=state.windows[0].id;save();render();toast("Sample studio restored.")}break;
 }
});
document.addEventListener("submit",e=>{
 const form=e.target;if(!["window-form","plant-form"].includes(form.id))return;e.preventDefault();
 const f=new FormData(form),id=form.dataset.id,name=String(f.get("name")).trim();if(!name){toast("Enter a name.");return}
 if(form.id==="window-form"){
  const horizon=Number(f.get("horizon")),overhang=Number(f.get("overhang")),dir=String(f.get("dir"));
  if(horizon>=overhang){toast("Upper cutoff must exceed the horizon angle.");return}
  const w={id:id||uid(),name,dir,horizon,overhang};
  if(id){const idx=state.windows.findIndex(x=>x.id===id);if(idx<0)return;state.windows[idx]=w}else{if(state.windows.length>=100){toast("Window limit reached.");return}state.windows.push(w)}
  selected=w.id;
 }else{
  const min=Number(f.get("min")),max=Number(f.get("max"));if(min>max){toast("Maximum must be at least the minimum.");return}
  const p={id:id||uid(),name,min,max,window:String(f.get("window")),kind:Number(f.get("kind"))};
  if(id){const idx=state.plants.findIndex(x=>x.id===id);if(idx<0)return;state.plants[idx]=p}else{if(state.plants.length>=500){toast("Plant limit reached.");return}state.plants.push(p)}
 }
 save();dialog.close();render();toast("Changes saved.");
});
window.addEventListener("hashchange",render);
window.addEventListener("storage",e=>{if(e.key===key)location.reload()});
save();render();
