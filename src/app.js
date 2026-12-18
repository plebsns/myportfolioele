import {profile,projects,lab,equipment,bench} from "./data.js";
import {views,sessions,notes,snippets,stack,quotes,highlightMetrics,downloads,faqs,labRules} from "./workspace-data.js";
import {$,$$,escape as esc,icon,hydrateIcons,read,save,lang,setLanguage,t} from "./ui.js";
import {initProjects,selectDomain,renderFilters,renderProjects,refreshSaved} from "./projects-ui.js";
import {openProject,openDetail,initTheater,fileIds} from "./theater.js";
import {initWorkshop,closeDialog,copyText} from "./workshop.js";
import {initNavigation} from "./navigation.js";
import {benchStage,stageNames} from "./build-status.js";
import {localize,watchLocale} from "./locale.js";
import {initPlatform,saveContact} from "./platform-ui.js";
import {state as platformState} from "./platform-store.js";
import {files} from "./workshop-resources.js";
import {saveButton} from "./saved.js";
import {initViews,goView} from "./views.js";
import {initLabTools} from "./lab-tools.js";
import {initInspectionTools} from "./inspection-tools.js";

const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const scheme=matchMedia("(prefers-color-scheme: dark)");
let theme=read("theme","dark"), paused=read("motion-paused","false")==="true", view="home", quote=0;
let commandIndex=0,commands=[],toastTimer,scrollFrame=0;
let rules={faults:true,cad:true};
try{rules={...rules,...JSON.parse(read("lab-rules","{}"))}}catch{}
const noteById=id=>notes.find(n=>n.id===id);
const availableNotes=()=>notes.filter(n=>projects.some(p=>p.id===n.project)&&labRules.every(r=>rules[r.id]||!r.notes.includes(n.id)));
function toast(message){
  const el=$("#toast"),host=$$("dialog[open]").at(-1)||document.body;
  if(el.parentElement!==host)host.append(el);
  el.textContent=message;el.classList.add("visible");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("visible"),2600);
}
document.addEventListener("close",e=>{
  const el=$("#toast");if(e.target.contains(el))document.body.append(el);
},true);
function setTheme(mode){
  theme=mode;save("theme",mode);
  const actual=mode==="system"?(scheme.matches?"dark":"light"):mode;
  document.documentElement.dataset.theme=actual;
  $("#theme-toggle").innerHTML=icon(actual==="dark"?"sun":"moon");
  $("#theme-toggle").setAttribute("aria-label",actual==="dark"?"Switch to light theme":"Switch to dark theme");
}
function setMotion(value){
  paused=value;save("motion-paused",String(value));document.body.classList.toggle("motion-paused",value);
  for(const id of ["pause-stack","pause-console"]){
    $("#"+id).textContent=value?"▶":"Ⅱ";
    $("#"+id).setAttribute("aria-label",value?"Resume animations":"Pause animations");
    $("#"+id).setAttribute("aria-pressed",String(value));
  }
  if(value)finishReveals();
}
function finishReveals(){
  $$(".reveal-ready").forEach(el=>{el.classList.add("is-visible");observer?.unobserve(el)});
  $$("[data-number]").forEach(el=>el.textContent=el.dataset.number);
}
async function copyEmail(){
  await copyText(profile.email,toast);
}
function renderConsole(){
  $("#console-nav").innerHTML=views.map(([id,glyph,label])=>`<button class="console-nav-item" data-view="${id}" aria-pressed="${view===id}"><span class="nav-glyph" aria-hidden="true">${glyph}</span>${esc(label)}</button>`).join("");
  $("#session-list").innerHTML=sessions.map(([id])=>`<button class="session-item" data-session="${id}" aria-pressed="false">${esc(id)}</button>`).join("");
  $("#console-view-title").textContent=views.find(v=>v[0]===view)?.[2]||"Home";
  const allowed=availableNotes();
  const visible=view==="home"?allowed.slice(0,3):allowed.filter(n=>n.view===view);
  const list=visible.length?visible:allowed.slice(0,3);
  $("#quick-actions").innerHTML=list.map(n=>`<button class="quick-card" data-note="${n.id}"><span class="glyph-box" aria-hidden="true">${esc(n.glyph)}</span><b>${esc(n.title)}</b><small>${esc(n.summary)}</small></button>`).join("");
}
function chooseView(id){
  view=views.some(v=>v[0]===id)?id:"home";$("#console-results").innerHTML="";$("#inspect-input").value="";renderConsole();
  if(view==="bench") $("#console-results").innerHTML=bench.map(([title,status,,next,id])=>`<h3>${esc(title)} · ${esc(status)}</h3><p>${esc(next)}</p><button data-open="${esc(id)}">Open case study →</button>`).join("");
  if(view==="builds") $("#console-results").innerHTML=`<h3>Project index</h3><p>Browse the six sample case studies and their revision logs.</p><button data-jump-builds>Go to builds →</button>`;
}
function showNote(id){
  const n=noteById(id);if(!n)return;
  $("#console-results").innerHTML=`<h3>${esc(n.title)}</h3><p>${esc(n.detail)}</p>
    <button data-open="${n.project}">Open ${n.project} →</button> · <a class="case-link" data-route href="#note/${n.id}">Open full note →</a>`;
  $("#inspect-input").value=n.title;
}
function showSession(id){
  const s=sessions.find(x=>x[0]===id);if(!s)return;
  chooseView(s[1]);$("#inspect-input").value=s[0];
  $$("[data-session]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.session===id)));
  $("#console-results").innerHTML=`<h3>${esc(s[2])}</h3><p>${esc(s[3])}</p><button data-open="${s[4]}">Inspect ${s[4]} →</button>`;
}
function searchNotes(query){
  const allowed=availableNotes();
  if(/brownout|brown.out/i.test(query)&&allowed.some(n=>n.id==="brownout")){showNote("brownout");$("#inspect-input").value=query;return}
  if(rules.cad&&/pla/i.test(query)&&/petg/i.test(query)&&/asa/i.test(query)){
    $("#console-results").innerHTML="<h3>Material fit comparison</h3><p>PLA is easy to print and stiff but softens at lower temperatures. PETG offers more ductility. ASA suits warmer outdoor service with an enclosed print process. Measure a clearance coupon for each material and printer profile.</p><button data-open='PRJ-004'>Open PRJ-004 →</button>";return;
  }
  const stop=new Set(["show","the","and","vs","compare","inspect","fix","v1","v2","to","a","with","for","driver","circuit"]);
  const words=query.toLowerCase().replace(/[^a-z0-9]+/g," ").split(/\s+/).filter(w=>w.length>1&&!stop.has(w));
  const ranked=allowed.map(n=>({n,score:words.reduce((a,w)=>a+(n.terms.includes(w)||n.title.toLowerCase().includes(w)?1:0),0)})).sort((a,b)=>b.score-a.score);
  if(!words.length||!ranked[0]?.score){
    $("#console-results").innerHTML="<h3>No matching notes</h3><p>Try PCB, I2C, brownout, PETG, PID or MQTT.</p>";return;
  }
  showNote(ranked[0].n.id);$("#inspect-input").value=query;
}
function renderQuote(){
  const [text,name,role]=quotes[quote];
  $("#quote-content").innerHTML=`<blockquote class="quote-text">${esc(text)}</blockquote><div class="quote-author"><span class="quote-avatar">“</span><span><b>${esc(name)}</b><br>${esc(role)}</span></div>`;
  $("#quote-dots").innerHTML=quotes.map((_,i)=>`<button class="quote-dot" data-quote="${i}" aria-label="Quote ${i+1}" aria-pressed="${i===quote}"></button>`).join("");
}
function animateNumber(el){
  const target=el.dataset.number,match=target.match(/^(\d+)(.*)$/);
  if(!match||reduced.matches||paused){el.textContent=target;return}
  const start=performance.now(),end=+match[1];
  function frame(now){
    if(paused||reduced.matches){el.textContent=target;return}
    const p=Math.min(1,(now-start)/650);el.textContent=Math.round(end*(1-Math.pow(1-p,3)))+match[2];
    if(p<1)requestAnimationFrame(frame);
  }requestAnimationFrame(frame);
}
const observer=!("IntersectionObserver" in window)?null:new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    entry.target.classList.add("is-visible");observer.unobserve(entry.target);
    entry.target.querySelectorAll("[data-number]").forEach(animateNumber);
    if(entry.target.matches("[data-number]"))animateNumber(entry.target);
  }
},{threshold:.12,rootMargin:"0px 0px -40px 0px"});
function reveal(root=document){
  if(!observer||reduced.matches||paused)return;
  root.querySelectorAll("[data-reveal]:not(.reveal-ready)").forEach((el,i)=>{
    el.style.setProperty("--stagger-index",String(i%3));el.classList.add("reveal-ready");observer.observe(el);
  });
}
function renderContent(){
  $("#hero-owner").textContent=profile.name;
  $("#brand-name").textContent=profile.name;
  const items=stack.map(([short,name])=>`<span class="stack-item"><b>${esc(short)}</b>${esc(name)}</span>`).join("");
  $("#stack-track").innerHTML=items+`<div aria-hidden="true" style="display:flex">${items}</div>`;
  $("#presets").innerHTML=[
    ["Motor brownout fix","Show I2C/CAN motor driver & v1 → v2 brownout fix"],
    ["Compare filaments","Compare PLA vs PETG vs ASA tolerances"],
    ["Power protection","Inspect power rail & protection circuit"]
  ].map(([label,q])=>`<button class="preset" data-query="${esc(q)}">${esc(label)} ↗</button>`).join("");
  $("#lab-rules").innerHTML=labRules.map(r=>`<label><input type="checkbox" data-lab-rule="${r.id}" ${rules[r.id]?"checked":""}> ${esc(r.label)}</label>`).join("");
  $("#snippet-cards").innerHTML=snippets.map(([title,id,summary,action])=>{
    const n=noteById(id);
    return `<article class="snippet-card" data-reveal data-card-route="#note/${id}"><div class="glyph-box" aria-hidden="true">${esc(n.glyph)}</div>
      <div class="snippet-code-wrap"><pre class="snippet-code" id="snippet-${id}">${esc(n.code)}</pre><button class="copy-mini" data-copy-target="snippet-${id}">Copy</button></div>
      <h3>${esc(title)}</h3><p>${esc(summary)}</p><a class="case-link" data-route href="#note/${id}">${esc(action)} →</a></article>`;
  }).join("");
  $("#tile-band").innerHTML=Array.from({length:96},(_,i)=>`<i style="opacity:${(.55+(i%7)*.065).toFixed(2)}"></i>`).join("");
  $("#metric-stack").innerHTML=highlightMetrics.map(([n,label])=>`<article class="metric-tile"><strong data-number="${esc(n)}">${esc(n)}</strong><span class="metric-caption">${esc(label)}</span></article>`).join("");
  renderQuote();renderConsole();
  $("#download-list").innerHTML=files.map(f=>`<article class="download-card" data-reveal data-card-route="#file/${f.id}"><span class="file-tag">${esc(f.format)} / ${esc(f.rev)}</span><h3>${esc(f.title)}</h3><p>${esc(f.description)}</p><a class="case-link" data-route href="#file/${f.id}">Inspect release →</a>
    ${f.format==="PDF"?`<button class="case-link" data-preview="${f.id}">Preview PDF</button>`:""} ${saveButton("file",f.id)}</article>`).join("");
  $("#lab-content").innerHTML=`<div class="lab-grid">${lab.map(([title,...lines])=>`<article class="info-panel" data-reveal><h3>${esc(title)}</h3>${lines.map(l=>`<p>${esc(l)}</p>`).join("")}</article>`).join("")}</div><div class="info-panel inventory"><h3>Instrument inventory</h3><div class="table-wrap"><table><thead><tr><th>Instrument</th><th>Model / specification</th></tr></thead><tbody>${equipment.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
  $("#bench-content").innerHTML=bench.filter(b=>projects.some(p=>p.id===b[4])).map(([title,state,date,next,id])=>`<article class="info-panel" data-reveal><span class="status wip">${esc(state)}</span><h3>${esc(title)}</h3><div class="bench-date">UPDATED ${esc(date)}</div><p>${esc(next)}</p>
    <div class="bench-stages" aria-label="Build stage">${stageNames.map(s=>`<span class="${benchStage[id]===s?"current":""}">${s}</span>`).join("")}</div><button class="case-link" data-open="${esc(id)}">${esc(id)} →</button></article>`).join("");
  $("#about-content").innerHTML=`<div class="about-grid"><article class="info-panel"><h3>${esc(profile.name)} · ${esc(profile.title)}</h3><p>${esc(profile.about)}</p></article><article class="info-panel"><h3>Next role</h3><p>${esc(profile.looking)}</p><p>${esc(profile.location)}</p></article></div>`;
  $("#faq-list").innerHTML=faqs.map(([q,a])=>`<details class="faq-item"><summary>${esc(q)}</summary><div class="faq-answer"><div><p>${esc(a)}</p></div></div></details>`).join("");
  $("#contact-content").innerHTML=`<p>For hardware roles, collaboration or a prototype brief, save a message to the demo workshop inbox.</p><div class="contact-actions"><button class="button primary" data-contact>Prepare message →</button><button class="button secondary" data-copy>${icon("copy")} ${esc(t("copy"))}</button>${Object.entries(profile.links).filter(([,v])=>/^https?:\/\//.test(v)||/^assets\/[\w./-]+\.pdf$/i.test(v)).map(([k,v])=>`<a class="button secondary" href="${esc(v)}" target="_blank" rel="noopener noreferrer">${icon(k)} ${esc(k)}</a>`).join("")}</div>`;
  const columns=[
    ["Portfolio",[["Interactive lab","#interactive-lab"],["Selected builds","#projects"],["News","#news"],["Tutorials","#tutorials"]]],
    ["Hardware domains",[["PCB & Electronics","#projects","PCB & Electronics"],["Robotics","#projects","Robotics"],["3D & CAD","#projects","3D Printing & CAD"]]],
    ["Downloads & Docs",[["File library","#downloads"],["Pinouts & parts","#references"],["Lab equipment","#lab"],["FAQ","#faq"]]],
    ["Connect",[["Contact","#contact"],["Shop","#view/shop"],["Saved Bench","#view/saved"]]]
  ];
  const social=Object.entries(profile.links).filter(([k])=>k!=="CV").map(([k,v])=>/^https?:\/\//.test(v)
    ?`<a class="social-link" href="${esc(v)}" target="_blank" rel="noopener noreferrer">${icon(k)} ${esc(k)}</a>`
    :"").join("");
  $("#footer-columns").innerHTML=columns.map(([title,links])=>`<div><h3>${esc(title)}</h3>${links.map(([l,url,d])=>`<a href="${esc(url)}"${d?` data-domain="${esc(d)}"`:""}>${esc(l)}</a>`).join("")}${title==="Connect"?social:""}</div>`).join("");
  $("#footer-owner").textContent=`© ${new Date().getFullYear()} ${profile.name} · site-v2.0.0`;
  $("#mobile-nav").innerHTML=[["Projects","#projects"],["News","#news"],["Tutorials","#tutorials"],["Downloads","#downloads"],["FAQ","#faq"],["Contact","#contact"],["Shop","#view/shop"],["Saved Bench","#view/saved"],["Admin","#view/admin"]].map(([l,u])=>'<a href="'+u+'" data-menu-link>'+esc(l)+'</a>').join("")+'<button data-mobile-tools>Lab tools</button>';
  $("#footer-language").value=lang;document.documentElement.lang=lang;
  reveal();
}
function paletteList(){
  return [
    ...[["Interactive lab","interactive-lab"],["Projects","projects"],["News","news"],["Tutorials & Articles","tutorials"],["Downloads","downloads"],["Lab","lab"],["Workbench","workbench"],["FAQ","faq"],["Contact","contact"]].map(([label,id])=>({label,kind:"Section",run:()=>location.hash=id})),
    {label:"Shop",kind:"View",run:()=>goView("shop")},{label:"Saved Bench",kind:"View",run:()=>goView("saved")},
    {label:"Lab tools",kind:"Tool",run:()=>$("#tools-dialog").showModal()},
    ...projects.map(p=>({label:p.title,kind:p.id,terms:p.tags.join(" "),run:()=>openProject(p.id)})),
    ...notes.map(n=>({label:n.title,kind:"Note",terms:n.terms,run:()=>openDetail("note",n.id)})),
    ...platformState.tutorials.filter(t=>t.published).map(t=>({label:t.title,kind:t.category,terms:t.summary,run:()=>openDetail("tutorial",t.id)})),
    ...platformState.products.map(p=>({label:p.name,kind:"Shop",terms:p.sku,run:()=>goView("product/"+p.sku.toLowerCase())})),
    {label:"Toggle theme",kind:"Theme",run:()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark")},
    {label:"Use system theme",kind:"Theme",run:()=>setTheme("system")},
    {label:t("copy"),kind:"Action",run:copyEmail}
  ];
}
function renderPalette(){
  const q=$("#palette-search").value.toLowerCase().trim();
  commands=paletteList().filter(c=>[c.label,c.kind,c.terms||""].join(" ").toLowerCase().includes(q));
  commandIndex=Math.max(0,Math.min(commandIndex,commands.length-1));
  $("#palette-results").innerHTML=commands.length?commands.map((c,i)=>`<button class="palette-option" role="option" aria-selected="${i===commandIndex}" data-command="${i}"><span>${esc(c.label)}</span><span class="micro">${esc(c.kind)}</span></button>`).join(""):"<p class='empty'>No results</p>";
}
function openPalette(){
  if($$("dialog[open]").length)return;
  $("#palette-dialog").showModal();$("#palette-search").value="";commandIndex=0;renderPalette();$("#palette-search").focus();
}
async function runCommand(i){const c=commands[i];if(c){await closeDialog($("#palette-dialog"));c.run()}}
function changeLanguage(v){
  const swap=()=>{setLanguage(v);renderContent();renderFilters();renderProjects();localize()};
  if(document.startViewTransition&&!reduced.matches&&!paused)document.startViewTransition(swap);
  else swap();
}
$("#inspect-form").addEventListener("submit",e=>{e.preventDefault();searchNotes($("#inspect-input").value)});
$("#lab-rules").addEventListener("change",e=>{
  const id=e.target.dataset.labRule;if(!id)return;
  rules[id]=e.target.checked;save("lab-rules",JSON.stringify(rules));
  $("#console-results").innerHTML="";renderConsole();
});
$("#quote-prev").addEventListener("click",()=>{quote=(quote+quotes.length-1)%quotes.length;renderQuote()});
$("#quote-next").addEventListener("click",()=>{quote=(quote+1)%quotes.length;renderQuote()});
$("#theme-toggle").addEventListener("click",()=>{
  const swap=()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark");
  if(document.startViewTransition&&!reduced.matches&&!paused)document.startViewTransition(swap);else swap();
});
scheme.addEventListener("change",()=>{if(theme==="system")setTheme("system")});
$("#language-toggle").addEventListener("click",()=>changeLanguage(lang==="en"?"cs":"en"));
$("#footer-language").addEventListener("change",e=>changeLanguage(e.target.value));
$("#open-palette").addEventListener("click",openPalette);
$("#palette-search").addEventListener("input",()=>{commandIndex=0;renderPalette()});
$("#open-menu").addEventListener("click",()=>{$("#menu-dialog").showModal();$("#open-menu").setAttribute("aria-expanded","true")});
$("#menu-dialog").addEventListener("close",()=>$("#open-menu").setAttribute("aria-expanded","false"));
$("#dismiss-announcement").addEventListener("click",()=>{$("#announcement").hidden=true;save("announcement-dismissed","true")});
$("#announcement-open").addEventListener("click",()=>projects.some(p=>p.id==="PRJ-002")?openProject("PRJ-002"):location.hash="projects");
for(const id of ["pause-stack","pause-console"]) $("#"+id).addEventListener("click",()=>setMotion(!paused));
$("#mascot").addEventListener("click",()=>{
  if(!paused&&!reduced.matches){$("#mascot").classList.remove("waving");void $("#mascot").offsetWidth;$("#mascot").classList.add("waving")}
});
document.addEventListener("click",e=>{
  const b=e.target.closest("button,a");
  if(!b){const card=e.target.closest(".project-card");if(card)openProject(card.querySelector("[data-open]").dataset.open);return}
  const d=b.dataset;
  if(b.hasAttribute("data-mobile-tools")){closeDialog($("#menu-dialog")).then(()=>$("#tools-dialog").showModal());return}
  if(b.hasAttribute("data-mobile-cart")||b.hasAttribute("data-mobile-admin")){
    closeDialog($("#menu-dialog")).then(()=>$(b.hasAttribute("data-mobile-cart")?"#open-cart":"#open-admin").click());return;
  }
  if(d.open)openProject(d.open);
  if(d.filter!==undefined){selectDomain(d.filter);$$("[data-filter]").find(x=>x.dataset.filter===d.filter)?.focus()}
  if(d.domain!==undefined){selectDomain(d.domain);$$(".nav-group[open]").forEach(x=>x.open=false)}
  if(d.view)chooseView(d.view);
  if(d.session)showSession(d.session);
  if(d.note)showNote(d.note);
  if(d.noteJump){$("#interactive-lab").scrollIntoView();showNote(d.noteJump)}
  if(d.query){$("#inspect-input").value=d.query;searchNotes(d.query)}
  if(d.quote!==undefined){quote=+d.quote;renderQuote()}
  if(d.command!==undefined)runCommand(+d.command);
  if(b.hasAttribute("data-jump-builds"))location.hash="projects";
  if(b.hasAttribute("data-copy"))copyEmail();
  if(b.hasAttribute("data-contact")){
    $("#contact-form").hidden=false;$("#form-confirmation").hidden=true;
    $("#inquiry-target").innerHTML='<option value="General inquiry">General inquiry</option>'+
      '<optgroup label="Projects">'+projects.map(p=>'<option>'+esc(p.id+" · "+p.title)+'</option>').join("")+'</optgroup>'+
      '<optgroup label="Tutorials">'+platformState.tutorials.filter(t=>t.published).map(t=>'<option>'+esc(t.title)+'</option>').join("")+'</optgroup>'+
      '<optgroup label="Shop items">'+platformState.products.map(p=>'<option>'+esc(p.name)+'</option>').join("")+'</optgroup>';
    $("#contact-dialog").showModal();
  }
  if(b.hasAttribute("data-menu-link"))closeDialog($("#menu-dialog"));
});
document.addEventListener("keydown",e=>{
  const editing=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)||document.activeElement?.isContentEditable;
  if(((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k")||(e.key==="/"&&!editing)){
    e.preventDefault();openPalette();return;
  }
  if($("#palette-dialog").open&&["ArrowDown","ArrowUp","Enter"].includes(e.key)){
    e.preventDefault();if(e.key==="Enter"){runCommand(commandIndex);return}
    commandIndex=commands.length?(commandIndex+(e.key==="ArrowDown"?1:-1)+commands.length)%commands.length:0;
    renderPalette();$$(".palette-option")[commandIndex]?.scrollIntoView({block:"nearest"});
  }
});
$("#contact-form").addEventListener("submit",e=>{
  e.preventDefault();const form=e.currentTarget,fields=new FormData(form);
  const errors={name:!String(fields.get("name")).trim()?"Enter your name.":"",
    email:! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(fields.get("email")))?"Enter a valid email address.":"",
    message:String(fields.get("message")).trim().length<10?"Enter at least 10 characters.":""};
  for(const [k,v] of Object.entries(errors)){
    $("[data-error="+k+"]").textContent=v;form.elements[k].setAttribute("aria-invalid",String(!!v));
  }
  const bad=Object.keys(errors).find(k=>errors[k]);if(bad){form.elements[bad].focus();return}
  saveContact(fields);
  form.hidden=true;const box=$("#form-confirmation");box.hidden=false;
  box.innerHTML='<h3>Message saved</h3><p>Your demo message is available in this browser’s admin dashboard. No email was sent.</p><button class="button primary" data-close="contact-dialog">Done</button>';
  form.reset();toast("Demo message saved");
  box.setAttribute("tabindex","-1");box.focus();
});
// Passive scroll updates are limited to one animation frame.
function updateScroll(){
  scrollFrame=0;if(paused||reduced.matches)return;
  const y=window.scrollY,progress=Math.min(1,y/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  document.documentElement.style.setProperty("--scroll-progress",String(progress));
  $("#mascot").style.setProperty("--peek",String(-Math.min(5,y/90)));
  $("#tile-band").style.setProperty("--tile-shift",String(Math.round(Math.sin(y/180)*2)));
}
addEventListener("scroll",()=>{if(!scrollFrame&&!paused&&!reduced.matches)scrollFrame=requestAnimationFrame(updateScroll)},{passive:true});
hydrateIcons();setTheme(theme);setMotion(paused);
if(read("announcement-dismissed","false")==="true")$("#announcement").hidden=true;
initProjects();renderContent();watchLocale();
initWorkshop(toast);initNavigation();initTheater();
initPlatform(toast,()=>{renderFilters();renderProjects();renderContent()});
initViews();initLabTools();initInspectionTools();
function updateClock(){
  const now=new Date(),parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Prague",hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZoneName:"short"}).format(now);
  const hour=Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Prague",hour:"numeric",hourCycle:"h23"}).format(now));
  $("#lab-clock").textContent=parts+" · "+(hour<6?"Night in the lab":hour<12?"Morning at the bench":hour<18?"Afternoon at the bench":"Evening in the lab");
  $("#lab-clock").dateTime=now.toISOString();
}
updateClock();setInterval(updateClock,60000)?.unref?.();
document.addEventListener("portfolio:bookmarks",refreshSaved);
new MutationObserver(()=>reveal($("#project-results"))).observe($("#project-results"),{childList:true,subtree:true});
reduced.addEventListener("change",()=>{if(reduced.matches)finishReveals()});
