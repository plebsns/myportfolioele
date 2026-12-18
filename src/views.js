import {$,$$,escape as esc,read,save} from "./ui.js";
import {closeDialog,copyText,savedBuilds} from "./workshop.js";
import {savedItems,saveButton,initSaved} from "./saved.js";
import {state} from "./platform-store.js";
import {files,news,references,shelf,activityDays} from "./workshop-resources.js";
const newsCats=["All","Builds & PCB","Tutorials & Guides","Shop & 3D","Site"];
let newsCategory="All",current="",sequence=0;
const labels={shop:"plebsns // SHOP",admin:"plebsns // LAB / Admin",saved:"Saved Bench",news:"News archive",reference:"Pinouts & parts",product:"Shop item"};
export function goView(path){
  const hash="#view/"+path;
  if(location.hash===hash){sync();return}
  history.pushState({workshopView:true,returnHash:location.hash||"#projects"},"",hash);
  dispatchEvent(new Event("portfolio:route"));sync();
}
function back(){
  if(history.state?.workshopView){history.back();return}
  history.replaceState(null,"",location.pathname+location.search+"#projects");dispatchEvent(new Event("portfolio:route"));sync();
}
function route(){return /^#view\/(shop|admin|saved|news|reference|product)(?:\/([a-z0-9-]+))?$/i.exec(location.hash)}
function newsCards(){
  return news.filter(n=>newsCategory==="All"||n.category===newsCategory).map(n=>`<article class="platform-card"><div class="platform-card-top"><span class="chip">${esc(n.category)}</span><time class="micro">${esc(n.date)}</time></div><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p>${n.id==="tools"?'<button class="case-link" data-open-lab-tools>Open lab tools →</button>':`<a class="case-link" ${n.link.startsWith("#view/")?"":"data-route"} href="${esc(n.link)}">Open update →</a>`}</article>`).join("");
}
function referenceCards(){
  return references.map(r=>`<article class="platform-card"><span class="chip">Pin reference</span><h3>${esc(r.title)}</h3><p>${esc(r.note)}</p><a class="case-link" href="#view/reference/${r.id}">Inspect reference →</a></article>`).join("")+
    `<article class="platform-card"><span class="chip">Materials</span><h3>Parts & filament shelf</h3><p>Material choices, power components and bench notes.</p><a class="case-link" href="#view/reference/shelf">Open shelf →</a></article>`;
}
function savedView(){
  const entries=[];
  for(const id of savedBuilds()){const p=state.projects.find(x=>x.id===id);if(p)entries.push([p.title,"Project","#project/"+p.id.toLowerCase()])}
  for(const key of savedItems()){
    const [kind,id]=key.split(":");
    const item=kind==="tutorial"?state.tutorials.find(x=>x.id===id):kind==="file"?files.find(x=>x.id===id):kind==="product"?state.products.find(x=>x.sku===id):null;
    if(item)entries.push([item.title||item.name,kind,kind==="tutorial"?"#tutorial/"+id:kind==="file"?"#file/"+id:"#view/product/"+id]);
  }
  return `<h1>Saved Bench</h1><p>Your saved items stay in this browser.</p><div class="platform-grid">${entries.map(([title,kind,href])=>`<article class="platform-card"><span class="chip">${esc(kind)}</span><h3>${esc(title)}</h3><a class="case-link" ${href.startsWith("#view/")?"":"data-route"} href="${esc(href)}">Open item →</a></article>`).join("")||"<p>No saved items yet. Use Save on a build, guide, file or shop item.</p>"}</div>`;
}
function extra(kind,id){
  const root=$("#extra-content");$("#extra-crumb").textContent="plebsns // LAB / "+labels[kind];
  if(kind==="saved"){root.innerHTML=savedView();return}
  if(kind==="news"){
    const item=news.find(n=>n.id===id);
    if(item){root.innerHTML=`<div class="eyebrow">${esc(item.category)} / ${esc(item.date)}</div><h1>${esc(item.title)}</h1><p>${esc(item.summary)}</p>${item.id==="tools"?'<button class="button secondary" data-open-lab-tools>Open lab tools →</button>':`<a class="button secondary" data-route href="${esc(item.link)}">Open related item →</a>`}`;return}
    root.innerHTML=`<h1>News archive</h1><div id="archive-news"></div>`;renderNews();return;
  }
  if(kind==="reference"){
    const r=references.find(x=>x.id===id);
    if(r){root.innerHTML=`<h1>${esc(r.title)}</h1><p>${esc(r.note)}</p><div class="spec-list">${r.lines.map(([a,b])=>`<div class="spec-row copy-row"><span><b>${esc(a)}</b> · ${esc(b)}</span><button class="copy-mini" data-copy-text="${esc(a+": "+b)}">Copy</button></div>`).join("")}</div>`;return}
    if(id==="shelf"){root.innerHTML=`<h1>Parts & filament shelf</h1><div class="platform-grid">${shelf.map(([name,desc])=>`<article class="platform-card"><h3>${esc(name)}</h3><p>${esc(desc)}</p></article>`).join("")}</div>`;return}
    root.innerHTML=`<h1>Pinouts & parts</h1><div class="platform-grid">${referenceCards()}</div>`;return;
  }
  if(kind==="product"){
    const p=state.products.find(x=>x.sku.toLowerCase()===String(id).toLowerCase());
    root.innerHTML=p?`<div class="eyebrow">${esc(p.sku)}</div><h1>${esc(p.name)}</h1><p>${esc(p.description)}</p><p>€${(p.price/100).toFixed(2)} · ${p.digital?"Digital":p.stock+" in stock"}</p><p>Variants · ${esc(p.variants.join(" / "))}</p>${saveButton("product",p.sku)} <a class="button primary" href="#view/shop/${esc(p.sku.toLowerCase())}">Open in shop →</a>`:"<h1>Item unavailable</h1><a href='#view/shop'>Return to shop</a>";
  }
}
function renderNews(){
  const filters=newsCats.map(c=>`<button class="filter-pill ${c===newsCategory?"selected":""}" data-news-filter="${esc(c)}" aria-pressed="${c===newsCategory}">${esc(c)}</button>`).join("");
  $("#news-filters").innerHTML=filters;$("#news-list").innerHTML=newsCards();
  if($("#archive-news"))$("#archive-news").innerHTML=`<div class="filters">${filters}</div><div class="platform-grid">${newsCards()}</div>`;
}
async function sync(){
  const m=route(),key=m?m[1]+"/"+(m[2]||""):"";
  if(key===current)return;current=key;const token=++sequence;
  const target=!m?null:m[1]==="shop"?$("#shop-dialog"):m[1]==="admin"?$("#admin-dialog"):$("#extra-dialog");
  await Promise.all(["#shop-dialog","#admin-dialog","#extra-dialog"].map($).filter(d=>d!==target&&d.open).map(closeDialog));
  if(token!==sequence||!target)return;
  if(m[1]==="admin")document.dispatchEvent(new Event("portfolio:admin-open"));
  else if(m[1]==="shop"){
    const search=$("#shop-search");search.value=m[2]||"";search.dispatchEvent(new Event("input",{bubbles:true}));
  }else extra(m[1],m[2]);
  if(!target.open)target.showModal();target.scrollTop=0;
}
export function initViews(){
  initSaved();
  $("#reference-list").innerHTML=referenceCards();renderNews();
  const days=activityDays();
  $("#activity-grid").innerHTML=days.map((d,i)=>`<button class="activity-cell level-${d.level}" data-day="${d.date}" tabindex="${i===days.length-1?0:-1}" title="${d.date} · ${d.level?d.kind:"No activity"}" aria-label="${d.date} · ${d.level?d.kind:"No activity"}"></button>`).join("");
  $("#activity-grid").addEventListener("keydown",e=>{
    const delta={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}[e.key];if(!delta)return;
    const cells=[...document.querySelectorAll("[data-day]")],index=cells.indexOf(e.target),next=cells[index+delta];
    if(index<0||!next)return;e.preventDefault();e.target.tabIndex=-1;next.tabIndex=0;next.focus();next.click();
  });
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-view-back],[data-news-filter],[data-day],[data-open-lab-tools],a[href^='#view/']");if(!b)return;
    if(b.hasAttribute("data-open-lab-tools")){$("#tools-dialog").showModal();return}
    if(b.hasAttribute("data-view-back")){e.preventDefault();back();return}
    if(b.dataset.newsFilter!==undefined){newsCategory=b.dataset.newsFilter;renderNews();return}
    if(b.dataset.day){const d=days.find(x=>x.date===b.dataset.day);$("#activity-detail").textContent=d.date+" · "+(d.level?d.kind:"No activity");return}
    if(b.matches("a[href^='#view/']")&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();goView(b.getAttribute("href").slice(6))}
  });
  for(const id of ["shop-dialog","admin-dialog","extra-dialog"])$("#"+id).addEventListener("cancel",e=>{e.preventDefault();back()});
  addEventListener("hashchange",sync);addEventListener("popstate",sync);addEventListener("portfolio:route",sync);
  document.addEventListener("portfolio:saved",()=>{if(current.startsWith("saved/"))extra("saved")});
  $("#open-saved").addEventListener("click",()=>goView("saved"));
  $("#open-admin").addEventListener("click",()=>goView("admin"));
  $("#open-tools").addEventListener("click",()=>$("#tools-dialog").showModal());
  sync();
}
