"use strict";
const $ = s => document.querySelector(s);
const escapeHTML = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const icons = {
 plus:'<path d="M12 5v14M5 12h14"/>', search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 basket:'<path d="M3 10h18l-2 10H5zM7 10l4-7m6 7-4-7M4 14h16"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 bowl:'<path d="M3 11h18c-1 6-4 9-9 9s-8-3-9-9Zm4 10h10M8 8c-2-2 2-3 1-5m5 5c-2-2 2-3 1-5"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 edit:'<path d="m4 16-1 5 5-1L20 8l-4-4zM13 7l4 4"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
 check:'<path d="m4 12 5 5L20 6"/>', download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 leaf:'<path d="M20 3C7 3 3 8 5 15s14 6 15-12ZM4 21l11-12"/>',
 upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4"/>'
};
const icon = n => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(icons[n]||"")+'</svg>';
const catalog = {
 spinach:{name:"Spinach",unit:"handful",color:"#dceacb",art:'<path d="M-4 27C-40 18-56-3-48-24c18-8 41 14 44 51Z" fill="#65984e"/><path d="M-4 26C-26-9-20-43-1-47c19 8 19 38-3 73Z" fill="#86ad59"/><path d="M-2 28c8-33 34-58 49-48 8 20-14 43-49 48Z" fill="#4f8549"/><path d="M-5 34-37-12m32 45 4-64m-4 64 40-43" fill="none"/>'},
 tomato:{name:"Tomatoes",unit:"piece",color:"#f6d9c3",art:'<circle cx="-17" cy="5" r="25" fill="#e36b46"/><circle cx="20" cy="10" r="24" fill="#ed8051"/><path d="m-17-19-12 5 9 4 4 7 5-8 12-4-13-3-5-9Zm37 6-11 4 8 4 4 7 5-8 11-3-13-3-4-8Z" fill="#62874a"/><path d="M-34 3q1-10 9-14m28 20q1-8 9-13" fill="none" stroke="#ffbc8a"/>'},
 chickpeas:{name:"Chickpeas",unit:"can",color:"#f0e4bd",art:'<path d="M-29-33h58v61q0 9-29 9t-29-9Z" fill="#c28e4d"/><ellipse cy="-33" rx="29" ry="8" fill="#e9d6a3"/><path d="M-29-15q29 9 58 0v31q-29 9-58 0Z" fill="#fff1ca"/><g fill="#d9a557"><circle cx="-9" cy="1" r="6"/><circle cx="3" cy="-3" r="6"/><circle cx="11" cy="5" r="6"/></g><path d="M-21 25q21 7 42 0" fill="none"/>'},
 lemon:{name:"Lemons",unit:"piece",color:"#f4e9ab",art:'<g transform="rotate(-18)"><path d="M-43 4q-4-7 5-10c12-27 61-28 76-2q10 1 9 9-3 6-10 7c-15 25-59 25-74 2q-7-1-6-6Z" fill="#efc64c"/><path d="M-29-3q10-12 28-13" stroke="#fff0a2" fill="none"/><path d="M19-18q10-17 28-10-12 15-28 10Z" fill="#729650"/></g>'},
 yogurt:{name:"Yogurt",unit:"cup",color:"#e1e5f1",art:'<path d="m-30-24 7 55q23 9 46 0l7-55Z" fill="#f9f1d9"/><path d="m-27-8 4 26q23 9 46 0l4-26q-27 8-54 0Z" fill="#a0b8cc"/><ellipse cy="-24" rx="31" ry="9" fill="#fbf8e9"/><path d="M-10 3q10-10 20 0-10 13-20 0Z" fill="#fff6d7"/>'},
 rice:{name:"Rice",unit:"cup",color:"#eadfcb",art:'<path d="M-42 2q7 34 42 34T42 2Z" fill="#d48456"/><ellipse cy="2" rx="42" ry="11" fill="#f7e8bd"/><path d="M-34 0q7-26 34-25 28 0 34 25" fill="#fff3d2"/><path d="m-18-7 4 2m8-11 3 3m8 1 5-2m8 8 4 2m-23 4 5 1" fill="none" stroke="#aa8753"/>'},
 egg:{name:"Eggs",unit:"piece",color:"#f4e2cf",art:'<path d="M-31 20c-17-18 1-59 17-59S18 0 2 19c-9 11-25 11-33 1Z" fill="#e7b87d"/><path d="M0 25c-13-15 0-50 15-50s32 32 18 49c-8 10-24 12-33 1Z" fill="#f8ddb0"/>'},
 onion:{name:"Onions",unit:"piece",color:"#eadcf0",art:'<path d="M-7-32q-3 13-19 23C-54 21-21 36 0 33S44 15 28-8Q8-22 7-34Z" fill="#bd83ab"/><path d="M0-30q-28 39 0 62m1-62q25 42-1 62m0-62v61" fill="none"/><path d="m-7-32 4-12 6 11 7-8-3 10" fill="#a6a15e"/>'},
 bread:{name:"Bread",unit:"slice",color:"#f0dfbb",art:'<path d="M-32-7c-18-14 2-31 32-31s50 17 32 31v36q-32 12-64 0Z" fill="#bb793c"/><path d="M-25-6c-16-12 3-25 25-25s41 13 25 25v29q-25 9-50 0Z" fill="#f4d594"/><path d="m-11 2 2 2m20 8 3 1m-18 5 3-1" fill="none"/>'},
 cheese:{name:"Cheese",unit:"handful",color:"#f6e8a8",art:'<path d="M-37 4 7-30l31 15v37L-37 32Z" fill="#edbd44"/><path d="m-37 4 75-19-31-15Z" fill="#f8d778"/><circle cx="2" cy="12" r="6" fill="#cd9636"/><circle cx="25" cy="3" r="4" fill="#cd9636"/>'},
 carrot:{name:"Carrots",unit:"piece",color:"#f7dbb9",art:'<g transform="rotate(35)"><path d="M-15-18q15-10 30 0C13 1 4 33 0 40c-5-8-13-37-15-58Z" fill="#e58240"/><path d="M0-23q-19-8-15-22 13 5 15 22Zm0 0q-4-24 7-28 8 14-7 28Zm0 0q10-20 24-15-3 13-24 15Z" fill="#71964a"/><path d="m-11-9 9 3m12 4-8 2m-7 12 8 2" fill="none"/></g>'}
};
catalog.cheese.name="Cheese";
const recipes = [
 {name:"Chickpea garden bowl",time:15,desc:"A bright, lemony bowl with warm chickpeas and wilted greens.",need:{chickpeas:1,spinach:2,lemon:0.5},steps:["Drain and rinse the chickpeas. Warm them in a skillet with a little oil.","Wilt the spinach in the same pan. Toss with chickpeas and lemon juice.","Season to taste and serve warm."],kind:"bowl"},
 {name:"Tomato toast stack",time:10,desc:"Juicy tomatoes piled onto crisp toast with a lemon finish.",need:{tomato:2,bread:2,lemon:0.25},steps:["Toast the bread until crisp.","Chop the tomatoes and toss with lemon juice, oil and salt.","Spoon onto toast and serve immediately."],kind:"toast"},
 {name:"Green rice skillet",time:20,desc:"A quick skillet for cooked rice and a generous handful of greens.",need:{rice:2,spinach:2,egg:2},steps:["Use safely stored cooked rice. Heat a little oil in a skillet.","Cook the eggs until set, then add rice and spinach.","Stir until the greens wilt and everything is hot throughout."],kind:"skillet"},
 {name:"Creamy lemon bowl",time:10,desc:"Cool yogurt and lemon make a tangy dressing for chickpeas.",need:{yogurt:0.5,lemon:0.5,chickpeas:1},steps:["Mix yogurt with lemon juice and a pinch of salt.","Drain and rinse the chickpeas.","Toss together and serve chilled."],kind:"bowl"},
 {name:"Tomato egg skillet",time:20,desc:"A cozy pan of softened tomatoes and gently cooked eggs.",need:{tomato:3,egg:2,onion:1},steps:["Slice the onion and soften it in a little oil.","Add chopped tomatoes and simmer until saucy.","Add eggs and cook until whites and yolks are set."],kind:"skillet"},
 {name:"Carrot crunch toast",time:15,desc:"Grated carrots and a yogurt spread bring leftover bread to life.",need:{carrot:1,bread:2,yogurt:0.25},steps:["Grate the carrot and mix with yogurt and seasoning.","Toast the bread.","Spread the carrot mixture over the toast."],kind:"toast"},
 {name:"Cheesy greens toast",time:15,desc:"A warm melt with spinach and cheese on crisp bread.",need:{spinach:1,cheese:1,bread:2},steps:["Wilt spinach in a pan and toast the bread.","Top the toast with spinach and cheese.","Heat until the cheese melts and serve."],kind:"toast"},
 {name:"Golden chickpea rice",time:20,desc:"A pantry friendly rice bowl with chickpeas and onion.",need:{rice:2,chickpeas:1,onion:1},steps:["Soften chopped onion in a little oil.","Add drained chickpeas and heat through.","Stir in safely stored cooked rice and heat until hot throughout."],kind:"bowl"}
];
// Canonical quantities use the units listed in the ingredient catalog.
const day = 86400000;
function dateOffset(n){const d=new Date();d.setDate(d.getDate()+n);return localDate(d)}
function localDate(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function daysLeft(date){return Math.round((Date.parse(date+"T12:00:00Z")-Date.parse(localDate(new Date())+"T12:00:00Z"))/day)}
function uid(){return globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)+Math.random().toString(36).slice(2)}
function samples(){return [["spinach",1,1,"Fridge"],["tomato",4,2,"Counter"],["chickpeas",2,24,"Pantry"],["lemon",2,7,"Fridge"],["yogurt",1,5,"Fridge"],["rice",4,45,"Pantry"]].map(([key,qty,offset,place])=>({id:uid(),key,name:catalog[key].name,unit:catalog[key].unit,qty,date:dateOffset(offset),place}))}
const storageKey="second-shelf-v1";
let items, persistent=true, filter="all", query="", route="pantry", mealFilter="all";
try{const saved=localStorage.getItem(storageKey);items=saved?validateItems(JSON.parse(saved)):samples()}catch(e){items=samples();persistent=false}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(items));persistent=true}catch(e){persistent=false}updateBadge()}
function updateBadge(){const badge=$(".local-badge");if(badge)badge.innerHTML="<span></span> "+(persistent?"Saved on this device":"Session only")}
function validateItems(data){
 if(!Array.isArray(data)||data.length>1000)throw Error("Invalid pantry");
 return data.map(x=>{
  if(!x||typeof x.name!=="string"||!x.name.trim()||x.name.length>60||typeof x.unit!=="string"||x.unit.length>25||!x.unit.trim()||!Number.isFinite(x.qty)||x.qty<=0||x.qty>10000||typeof x.date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!Number.isFinite(Date.parse(x.date))||localDate(new Date(x.date+"T12:00:00"))!==x.date||!["Fridge","Freezer","Pantry","Counter"].includes(x.place))throw Error("Invalid item");
  const key=Object.hasOwn(catalog,x.key)&&x.unit===catalog[x.key].unit?x.key:"custom";
  return {id:uid(),key,name:x.name.trim(),unit:x.unit.trim(),qty:x.qty,date:x.date,place:x.place};
 });
}
function statusFor(item){const n=daysLeft(item.date);return n<0?"past":n===0?"today":n<=3?"soon":"fresh"}
function statusLabel(item){const n=daysLeft(item.date);return n<0?"Past date":n===0?"Today":n===1?"Tomorrow":n<=3?"Use soon":"Fresh"}
function dateText(date){return new Date(date+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"})}
function plural(unit,qty){return qty===1?unit:unit==="piece"?"pieces":unit==="handful"?"handfuls":unit+"s"}
function foodArt(key){
 const c=catalog[key]||{color:"#e0e7d8",art:'<path d="M-28-20h56l-5 51h-46Z" fill="#b3c394"/><ellipse cy="-20" rx="28" ry="8" fill="#eaf0cc"/><path d="M-14 1h28" fill="none"/>'};
 return '<svg viewBox="0 0 240 125" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="240" height="125" fill="'+c.color+'"/><g fill="#476447" opacity=".22"><circle cx="18" cy="83" r="2"/><circle cx="28" cy="95" r="2"/><circle cx="40" cy="84" r="2"/><circle cx="199" cy="32" r="2"/><circle cx="213" cy="22" r="2"/><circle cx="220" cy="38" r="2"/></g><ellipse cx="120" cy="105" rx="47" ry="7" fill="#496346" opacity=".18"/><g transform="translate(120 64) scale(.92)" stroke="#35503a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+c.art+'</g></svg>';
}
function mealArt(kind){
 const bg=kind==="toast"?"#f5dabc":kind==="skillet"?"#e5dfed":"#dce9c8";
 let food=kind==="toast"?'<g transform="rotate(-10 120 70)"><path d="M75 56q-10-23 44-26 52 2 44 26v38q-44 13-88 0Z" fill="#ba743a"/><path d="M82 55q-6-17 37-19 40 2 36 19v32q-36 10-73 0Z" fill="#f0cf85"/><g fill="#db6941"><circle cx="103" cy="56" r="12"/><circle cx="131" cy="59" r="12"/><circle cx="115" cy="77" r="11"/></g></g>':'<ellipse cx="120" cy="68" rx="54" ry="32" fill="#f9e8bc"/><g fill="#d9a64d"><circle cx="92" cy="66" r="7"/><circle cx="110" cy="54" r="7"/><circle cx="131" cy="73" r="7"/><circle cx="150" cy="61" r="7"/><circle cx="110" cy="78" r="7"/></g><g fill="#68934d"><path d="M87 77q4-22 19-18-1 16-19 18Z"/><path d="M120 64q4-22 20-16-3 14-20 16Z"/><path d="M135 86q3-16 21-18-4 16-21 18Z"/></g><path d="M70 72q6 35 50 35t50-35q-50 36-100 0Z" fill="'+(kind==="skillet"?"#748b82":"#d78c5a")+'"/>';
 return '<svg viewBox="0 0 240 125" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="240" height="125" fill="'+bg+'"/><ellipse cx="120" cy="109" rx="62" ry="7" fill="#344b35" opacity=".15"/><g stroke="#39513a" stroke-width="2.3" stroke-linejoin="round">'+food+'</g></svg>';
}
function matchRecipe(r){
 let missing=[],urgent=0;
 for(const [key,qty] of Object.entries(r.need)){
  const stock=items.filter(i=>i.key===key&&daysLeft(i.date)>=0).sort((a,b)=>a.date.localeCompare(b.date));
  const total=stock.reduce((s,i)=>s+i.qty,0);
  if(total+1e-8<qty)missing.push(key);
  if(stock.length&&daysLeft(stock[0].date)<=3)urgent++;
 }
 return {missing,urgent,ready:missing.length===0};
}
function rankedMeals(){return recipes.map((r,index)=>({r,index,...matchRecipe(r)})).sort((a,b)=>Number(b.ready)-Number(a.ready)||a.missing.length-b.missing.length||b.urgent-a.urgent||a.r.time-b.r.time)}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),3000)}
function go(r){location.hash=r}
function hero(){return '<section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="spark">✳</span> FOOD RESCUE DASHBOARD</div><h1>Give your pantry<br>a second chance.</h1><p>Keep track of what you have, use it at its best, and turn forgotten ingredients into delicious meals.</p><div class="actions"><button class="btn primary" data-action="meals">Plan a rescue meal '+icon("arrow")+'</button><a class="text-link" href="#guide">How it works</a></div></div><div class="hero-art"><img src="./shelf-art.svg" alt="Illustrated basket of vegetables and pantry jars"></div></section>'}
function metrics(){
 const soon=items.filter(i=>daysLeft(i.date)>=0&&daysLeft(i.date)<=3).length;
 const ready=recipes.filter(r=>matchRecipe(r).ready).length;
 return '<div class="metrics"><div class="metric"><span class="metric-icon">'+icon("basket")+'</span><div><strong>'+items.length+'</strong><small>Items on shelf</small></div></div><div class="metric"><span class="metric-icon warm">'+icon("clock")+'</span><div><strong>'+soon+'</strong><small>Use in 3 days</small></div></div><div class="metric"><span class="metric-icon gold">'+icon("bowl")+'</span><div><strong>'+ready+'</strong><small>Meals ready to make</small></div></div></div>';
}
function foodCard(i){const st=statusFor(i);return '<article class="food-card"><div class="food-art">'+foodArt(i.key)+'<span class="status '+st+'">'+statusLabel(i)+'</span></div><div class="food-body"><div class="card-top"><h3>'+escapeHTML(i.name)+'</h3><button class="icon-btn" data-edit="'+i.id+'" aria-label="Edit '+escapeHTML(i.name)+'">'+icon("edit")+'</button></div><p class="subline">'+i.qty+' '+escapeHTML(plural(i.unit,i.qty))+' · '+escapeHTML(i.place)+'</p><div class="date-line">'+icon("calendar")+' Target: '+dateText(i.date)+'</div></div></article>'}
function visibleItems(){return items.filter(i=>(filter==="all"||filter==="soon"&&["soon","today"].includes(statusFor(i))||filter==="fresh"&&statusFor(i)==="fresh"||filter==="past"&&statusFor(i)==="past")&&i.name.toLowerCase().includes(query.toLowerCase())).sort((a,b)=>a.date.localeCompare(b.date)||a.name.localeCompare(b.name))}
function renderCards(){const list=visibleItems();$("#food-list").innerHTML=list.length?list.map(foodCard).join(""):'<div class="empty" style="grid-column:1/-1"><h3>Nothing on this shelf</h3><p>Try another filter or add an ingredient.</p><button class="btn secondary" data-action="add">'+icon("plus")+' Add item</button></div>'}
function pantry(){
 $("#main").innerHTML=hero()+metrics()+'<section class="section"><div class="section-heading"><div><h2>On the shelf</h2><p>Your ingredients, ordered by their target date.</p></div><button class="btn primary" data-action="add">'+icon("plus")+' Add item</button></div><div class="toolbar"><div class="chips" aria-label="Filter pantry">'+[["all","All items"],["soon","Use soon"],["fresh","Fresh"],["past","Past date"]].map(([v,l])=>'<button class="chip '+(filter===v?"selected":"")+'" aria-pressed="'+(filter===v)+'" data-filter="'+v+'">'+l+'</button>').join("")+'</div><label class="search">'+icon("search")+'<input id="search" type="search" placeholder="Find an item" aria-label="Find an item" value="'+escapeHTML(query)+'"></label></div><div class="cards" id="food-list"></div></section><section class="section"><div class="section-heading"><div><div class="eyebrow">FROM YOUR SHELF</div><h2>Rescue meals</h2></div><a class="btn secondary" href="#meals">See all meals '+icon("arrow")+'</a></div><div class="meal-grid">'+rankedMeals().slice(0,3).map(mealCard).join("")+'</div></section>';
 renderCards();$("#search").addEventListener("input",e=>{query=e.target.value;renderCards()});
}
function mealCard(m){return '<article class="meal-card"><div class="meal-art">'+mealArt(m.r.kind)+'</div><div class="meal-body"><div class="meal-meta">'+icon("clock")+' '+m.r.time+' min <span class="tag '+(m.ready?"":"missing")+'">'+(m.ready?"Ready to make":m.missing.length+" ingredient"+(m.missing.length===1?"":"s")+" short")+'</span></div><h3>'+m.r.name+'</h3><p>'+m.r.desc+'</p><button class="btn secondary" data-recipe="'+m.index+'">View recipe '+icon("arrow")+'</button></div></article>'}
function meals(){
 const list=rankedMeals().filter(m=>mealFilter!=="ready"||m.ready);
 $("#main").innerHTML='<div class="page-heading"><div class="eyebrow"><span class="spark">✳</span> MEAL FINDER</div><h1>Rescue meals</h1><p>Recipes ranked by your available ingredients and what needs using soon.</p></div><section class="section"><div class="toolbar"><div class="chips">'+[["all","All recipes"],["ready","Ready to make"]].map(([v,l])=>'<button class="chip '+(mealFilter===v?"selected":"")+'" aria-pressed="'+(mealFilter===v)+'" data-meal-filter="'+v+'">'+l+'</button>').join("")+'</div><a href="#pantry" class="text-link">Back to pantry</a></div><div class="meal-grid">'+(list.length?list.map(mealCard).join(""):'<div class="empty"><h3>No ready meals yet</h3><p>Add more ingredients or browse all recipes.</p></div>')+'</div></section>';
}

function render(){
 const hash=location.hash.slice(1);
 route=["pantry","meals","shopping","guide"].includes(hash)?hash:"pantry";
 document.querySelectorAll("[data-route]").forEach(a=>{a.classList.toggle("active",a.dataset.route===route);if(a.dataset.route===route)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 ({pantry,meals,shopping,guide}[route])();
}
const dialog=$("#dialog");
function openDialog(title,body){
 dialog.innerHTML='<div class="dialog-head"><h2 id="dialog-title">'+escapeHTML(title)+'</h2><button class="icon-btn" data-action="close" aria-label="Close dialog">'+icon("close")+'</button></div>'+body;
 if(!dialog.open)dialog.showModal();
}
function itemDialog(id){
 const i=items.find(x=>x.id===id);
 const key=i&&catalog[i.key]?i.key:"custom";
 const options=['<option value="custom">Custom ingredient</option>'].concat(Object.entries(catalog).map(([k,c])=>'<option value="'+k+'" '+(key===k?"selected":"")+'>'+c.name+'</option>')).join("");
 openDialog(i?"Edit ingredient":"Add an ingredient",'<form id="item-form" data-id="'+(i?i.id:"")+'"><div class="field"><label for="catalog-key">Ingredient type</label><select id="catalog-key" name="key">'+options+'</select></div><div class="field"><label for="item-name">Name</label><input id="item-name" name="name" maxlength="60" required value="'+escapeHTML(i?i.name:"")+'" placeholder="e.g. Avocado"></div><div class="field-row"><div class="field"><label for="qty">Quantity</label><input id="qty" name="qty" type="number" min="0.01" max="10000" step="any" required value="'+(i?i.qty:1)+'"></div><div class="field"><label for="unit">Unit</label><input id="unit" name="unit" maxlength="25" required value="'+escapeHTML(i?i.unit:"piece")+'"></div></div><div class="field-row"><div class="field"><label for="target-date">Target date</label><input id="target-date" name="date" type="date" required value="'+(i?i.date:dateOffset(3))+'"></div><div class="field"><label for="place">Storage</label><select id="place" name="place">'+["Fridge","Freezer","Pantry","Counter"].map(p=>'<option '+(i&&i.place===p?"selected":"")+'>'+p+'</option>').join("")+'</select></div></div><p class="hint">Choose your own quality target. Check storage guidance and the food itself before using it.</p><div class="dialog-actions">'+(i?'<button class="btn secondary danger" type="button" data-remove="'+i.id+'">Remove</button>':"")+'<button class="btn secondary" type="button" data-action="close">Cancel</button><button class="btn primary" type="submit">Save item</button></div></form>');
 const select=$("#catalog-key"),name=$("#item-name"),unit=$("#unit");
 if(key!=="custom")unit.readOnly=true;
 select.addEventListener("change",()=>{const c=catalog[select.value];if(c){name.value=c.name;unit.value=c.unit;unit.readOnly=true}else{name.value="";unit.value="piece";unit.readOnly=false}});
}
function recipeDialog(index){
 const r=recipes[index];if(!r)return;
 const m=matchRecipe(r);
 const lines=Object.entries(r.need).map(([k,n])=>'<li><span>'+n+' '+plural(catalog[k].unit,n)+' · '+catalog[k].name+'</span><span class="tag '+(m.missing.includes(k)?"missing":"")+'">'+(m.missing.includes(k)?"Need more":"In pantry")+'</span></li>').join("");
 openDialog(r.name,'<div class="meal-meta">'+icon("clock")+' '+r.time+' min · 2 servings</div><p class="hint">'+r.desc+'</p><ul class="ingredient-list">'+lines+'</ul><p class="hint">Also use oil, salt and pepper to taste. Quantities are for two servings.</p><ol class="steps">'+r.steps.map(s=>'<li>'+s+'</li>').join("")+'</ol><div class="dialog-actions">'+(m.ready?'<button class="btn primary" data-cook="'+index+'">'+icon("check")+' Mark cooked</button>':'<button class="btn primary" data-shop-recipe="'+index+'">'+icon("plus")+' Add missing to list</button>')+'</div>');
}
function cook(index){
 const r=recipes[index];if(!r||!matchRecipe(r).ready){toast("Ingredients are no longer available.");return}
 for(const [k,n] of Object.entries(r.need)){
  let remain=n;
  const stock=items.filter(i=>i.key===k&&daysLeft(i.date)>=0).sort((a,b)=>a.date.localeCompare(b.date));
  for(const i of stock){const used=Math.min(i.qty,remain);i.qty=Math.round((i.qty-used)*10000)/10000;remain=Math.round((remain-used)*10000)/10000;if(remain<=0)break}
 }
 items=items.filter(i=>i.qty>0);save();dialog.close();render();toast("Meal logged. Pantry quantities updated.");
}
let shoppingItems={};
try{const raw=JSON.parse(localStorage.getItem("second-shelf-shopping-v1")||"{}");for(const [k,v] of Object.entries(raw)){if(Object.hasOwn(catalog,k)&&Number.isFinite(v.qty)&&v.qty>0&&v.qty<=10000)shoppingItems[k]={qty:v.qty,done:!!v.done}}}catch(e){}
function saveShopping(){try{localStorage.setItem("second-shelf-shopping-v1",JSON.stringify(shoppingItems))}catch(e){toast("Shopping list could not be saved on this device.")}}
function addMissing(index){
 const r=recipes[index];if(!r)return;
 for(const [k,n] of Object.entries(r.need)){
  const total=items.filter(i=>i.key===k&&daysLeft(i.date)>=0).reduce((a,i)=>a+i.qty,0);
  const deficit=Math.round((n-total)*10000)/10000;
  if(deficit>0)shoppingItems[k]={qty:Math.max(deficit,shoppingItems[k]&&!shoppingItems[k].done?shoppingItems[k].qty:0),done:false};
 }
 saveShopping();dialog.close();toast("Missing ingredients added to shopping list.");
}
function shopping(){
 const entries=Object.entries(shoppingItems);
 $("#main").innerHTML='<div class="page-heading"><div class="eyebrow"><span class="spark">✳</span> MARKET RUN</div><h1>Shopping list</h1><p>Missing ingredients from your selected rescue meals.</p></div><section class="panel"><h2>Your list</h2>'+(entries.length?'<ul class="ingredient-list">'+entries.map(([k,v])=>'<li><label class="check-row"><input type="checkbox" data-shop-check="'+k+'" '+(v.done?"checked":"")+'><span style="'+(v.done?"text-decoration:line-through":"")+'">'+catalog[k].name+' · '+v.qty+' '+plural(catalog[k].unit,v.qty)+'</span></label><button class="icon-btn" data-shop-remove="'+k+'" aria-label="Remove '+catalog[k].name+'">'+icon("close")+'</button></li>').join("")+'</ul>':'<p>Your list is empty. Open a recipe and add its missing ingredients.</p>')+'<div class="actions"><a href="#meals" class="btn primary">Browse rescue meals '+icon("arrow")+'</a>'+(entries.some(([,v])=>v.done)?'<button class="btn secondary" data-action="clear-checked">Clear checked</button>':"")+'</div></section>';
}
function guide(){
 $("#main").innerHTML='<div class="page-heading"><div class="eyebrow"><span class="spark">✳</span> FIELD GUIDE</div><h1>How Second Shelf works</h1><p>A small system for making the most of your food.</p></div><div class="guide-grid"><section class="panel"><h2>1. Stock your shelf</h2><p>Add ingredients with a quantity, storage location and target date. The first visit includes sample items; edit or remove them to make the shelf yours.</p></section><section class="panel"><h2>2. Find your next meal</h2><p>Rescue meals use the catalog ingredients and quantities in your pantry. Recipes with available ingredients and approaching dates rise to the top.</p></section><section class="panel"><h2>3. Cook and update</h2><p>Mark a recipe cooked to subtract its ingredients, oldest target dates first. Add missing ingredients to your shopping list when you need them.</p></section><section class="panel"><h2>Food safety</h2><p>Target dates are planning reminders. Storage conditions and food safety guidance matter. Discard food that may be unsafe; never taste it to check. Past date items are excluded from recipe matches.</p></section></div><section class="panel"><h2>Your data</h2><p>Pantry and shopping data stay in this browser on this device. Export a backup before clearing browser data or switching devices.</p><div class="actions"><button class="btn primary" data-action="export">'+icon("download")+' Export backup</button><button class="btn secondary" data-action="import">'+icon("upload")+' Import backup</button><input id="backup-file" type="file" accept=".json,application/json" hidden><button class="btn secondary" data-action="reset-samples">Restore sample pantry</button><button class="btn secondary danger" data-action="clear-pantry">Clear pantry</button></div></section>';
 $("#backup-file").addEventListener("change",importBackup);
}
function exportBackup(){
 const blob=new Blob([JSON.stringify({version:1,items,shopping:shoppingItems},null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="second-shelf-"+localDate(new Date())+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Backup downloaded.");
}
async function importBackup(e){
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>2000000)throw Error("Too large");
  const data=JSON.parse(await file.text());if(data.version!==1)throw Error("Unknown version");
  const next=validateItems(data.items),shop={};
  for(const [k,v] of Object.entries(data.shopping||{})){if(!Object.hasOwn(catalog,k)||!v||!Number.isFinite(v.qty)||v.qty<=0||v.qty>10000)throw Error("Invalid shopping list");shop[k]={qty:v.qty,done:!!v.done}}
  if(!confirm("Replace your current pantry and shopping list with this backup?"))return;
  items=next;shoppingItems=shop;save();saveShopping();render();toast("Backup restored.");
 }catch(err){toast("Invalid backup. Choose a Second Shelf JSON file.")}finally{e.target.value=""}
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 const d=b.dataset;
 if(d.filter){filter=d.filter;pantry();return}
 if(d.mealFilter){mealFilter=d.mealFilter;meals();return}
 if(d.edit){itemDialog(d.edit);return}
 if(d.recipe!==undefined){recipeDialog(Number(d.recipe));return}
 if(d.cook!==undefined){cook(Number(d.cook));return}
 if(d.shopRecipe!==undefined){addMissing(Number(d.shopRecipe));return}
 if(d.remove){if(confirm("Remove this ingredient from your pantry?")){items=items.filter(i=>i.id!==d.remove);save();dialog.close();render();toast("Ingredient removed.")}return}
 if(d.shopRemove){delete shoppingItems[d.shopRemove];saveShopping();shopping();return}
 switch(d.action){
  case "add":itemDialog();break;
  case "close":dialog.close();break;
  case "meals":go("meals");break;
  case "export":exportBackup();break;
  case "import":$("#backup-file").click();break;
  case "reset-samples":if(confirm("Replace your pantry with the sample ingredients?")){items=samples();save();render();toast("Sample pantry restored.")}break;
  case "clear-pantry":if(confirm("Clear all pantry ingredients? Export a backup first if you need them.")){items=[];save();render();toast("Pantry cleared.")}break;
  case "clear-checked":for(const [k,v] of Object.entries(shoppingItems))if(v.done)delete shoppingItems[k];saveShopping();shopping();break;
 }
});
document.addEventListener("change",e=>{const k=e.target.dataset.shopCheck;if(k&&shoppingItems[k]){shoppingItems[k].done=e.target.checked;saveShopping();shopping()}});
document.addEventListener("submit",e=>{
 if(e.target.id!=="item-form")return;
 e.preventDefault();
 const f=new FormData(e.target),key=String(f.get("key")),name=String(f.get("name")).trim(),unit=String(f.get("unit")).trim(),qty=Number(f.get("qty")),date=String(f.get("date")),place=String(f.get("place"));
 try{
  const [entry]=validateItems([{key,name,unit,qty,date,place}]);
  const id=e.target.dataset.id;
  if(id){const idx=items.findIndex(i=>i.id===id);if(idx<0)throw Error("Missing");entry.id=id;items[idx]=entry}else items.push(entry);
  save();dialog.close();filter="all";query="";if(route!=="pantry")go("pantry");else render();toast("Ingredient saved.");
 }catch(err){toast("Please enter a valid ingredient and date.")}
});
window.addEventListener("hashchange",render);
window.addEventListener("storage",e=>{if(e.key===storageKey||e.key==="second-shelf-shopping-v1")location.reload()});
save();render();
