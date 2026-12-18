import { profile, stages, domains, lab, equipment, bench, projects } from "./data.js";
import { dictionary } from "./i18n.js";
import { illustration } from "./art.js";

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const escape = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const paths = {
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  "arrow-right":'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  moon:'<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1m-1 7h1m-1 7h1"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  external:'<path d="M13 4h7v7m0-7L10 14M10 5H5v15h15v-6"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  GitHub:'<path d="M9 19c-4 1-4-2-6-2m12 5v-4c0-1-.3-2-1-2.5 3-.4 6-1.5 6-6.5 0-1.3-.5-2.5-1.5-3.5.2-.6.7-2-.2-3.5 0 0-1.2-.4-3.8 1.5a13 13 0 0 0-7 0C4.9 1.6 3.7 2 3.7 2c-.9 1.5-.4 2.9-.2 3.5C2.5 6.5 2 7.7 2 9c0 5 3 6.1 6 6.5-.7.5-1 1.5-1 2.5v4"/>',
  LinkedIn:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7m0-10v.1M12 17v-7m0 3c0-4 5-4 5 0v4"/>',
  YouTube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>',
  Printables:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  Hackaday:'<path d="m12 2 2 6 6-2-3 6 5 3-7 1-3 6-3-6-7-1 5-3-3-6 6 2z"/>',
  CV:'<path d="M5 2h10l4 4v16H5zM15 2v5h4M8 12h8m-8 4h8"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]||""}</svg>`;
function hydrateIcons(root=document) { root.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon)); }
function read(key,fallback) { try { return localStorage.getItem(key)||fallback; } catch { return fallback; } }
function save(key,value) { try { localStorage.setItem(key,value); } catch {} }
let lang=read("language","en")==="cs"?"cs":"en";
let filter="all", query="", sort="featured", view="grid", selectedCommand=0, commands=[], toastTimer, activeProject=null;
const t = key => dictionary[lang][key] ?? key;
const sections=["projects","lab","workbench","about","contact"];
function toast(message) {
  const el=$("#toast"); el.textContent=message; el.classList.add("visible");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("visible"),2400);
}
function setTheme(theme) {
  const mode=theme;
  if(theme==="system") theme=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";
  document.documentElement.dataset.theme=theme;
  const light=theme==="light";
  $("#theme-toggle").innerHTML=icon(light?"moon":"sun");
  $("#theme-toggle").setAttribute("aria-label",light?"Switch to dark theme":"Switch to light theme");
  save("theme",mode);
}
async function copyEmail() {
  if (!profile.email.includes("[PLACEHOLDER")) {
    try { await navigator.clipboard.writeText(profile.email); toast(t("copied")); return; }
    catch { toast(profile.email); return; }
  }
  toast(t("noEmail"));
}
function renderPipeline() {
  $("#pipeline").innerHTML=stages.map((s,i)=>`<button class="stage" aria-expanded="false" data-stage="${i}"><span class="stage-num">0${i+1} /</span><span class="stage-title">${escape(t("stages")[i])}</span></button>`).join("");
  const close=()=>$$(".stage").forEach(b=>{b.setAttribute("aria-expanded","false"); delete b.dataset.pinned; b.querySelector(".stage-tip")?.remove();});
  const open=b=>{close();b.setAttribute("aria-expanded","true");b.insertAdjacentHTML("beforeend",`<span class="stage-tip">${escape(t("stageDetails")[+b.dataset.stage])}</span>`);};
  $$(".stage").forEach(b=>{
    b.addEventListener("mouseenter",()=>open(b));
    b.addEventListener("mouseleave",()=>{if(b.dataset.pinned!=="true") close();});
    b.addEventListener("click",()=>{if(b.dataset.pinned==="true"){delete b.dataset.pinned;close();}else{open(b);b.dataset.pinned="true";}});
    b.addEventListener("keydown",e=>{if(e.key==="Escape") close();});
    b.addEventListener("blur",close);
  });
}
function renderStatic() {
  $("#brand-name").textContent=profile.name;
  $("#availability").textContent="STATUS: "+profile.availability;
  $("#hero-title").innerHTML=`${escape(t("heroLine"))}<br><span>${escape(t("heroEnd"))}</span>`;
  $(".hero-description").textContent=t("heroDescription");
  $$("[data-i18n]").forEach(el=>el.textContent=t(el.dataset.i18n));
  document.documentElement.lang=lang;
  $("#language-toggle").textContent=lang.toUpperCase();
  $("#project-search").placeholder=t("search");
  $("#sort").innerHTML=["featured","newest","complexity"].map(v=>`<option value="${v}">${escape(t(v))}</option>`).join("");
  $("#sort").value=sort;
  $("#hero-art").innerHTML=illustration("robot",true);
  $("#metrics").innerHTML=profile.metrics.map(([v,l])=>`<div class="metric"><strong>${escape(v)}</strong><span class="metric-label">${escape(l)}*</span></div>`).join("");
  $("#index-count").textContent=`${String(projects.length).padStart(2,"0")} ${t("entries")}`;
  $("#footer-owner").textContent=`© ${new Date().getFullYear()} ${profile.name}`;
  $("#mobile-nav").innerHTML=sections.map(k=>`<a href="#${k}" data-menu-link>${escape(t(k))}</a>`).join("");
  $("#lab-content").innerHTML=`<div class="lab-grid">${lab.map(([title,...lines])=>`<article class="info-panel"><h3>${escape(title)}</h3>${lines.map(l=>`<p>${escape(l)}</p>`).join("")}</article>`).join("")}</div>
    <div class="info-panel inventory"><h3>${escape(t("equipment"))}</h3><div class="table-wrap"><table><thead><tr><th>${escape(t("instrument"))}</th><th>${escape(t("model"))}</th></tr></thead><tbody>${equipment.map(r=>`<tr>${r.map(c=>`<td>${escape(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
  $("#bench-content").innerHTML=bench.map(([title,status,date,next,id])=>`<article class="info-panel"><span class="status wip">${escape(status)}</span><h3>${escape(title)}</h3><div class="bench-date">${escape(t("updated"))} ${escape(date)}</div><p>${escape(next)}</p><button class="case-link" data-open="${escape(id)}">${escape(id)} ${icon("arrow-right")}</button></article>`).join("");
  $("#about-content").innerHTML=`<div class="about-grid"><article class="info-panel"><h3>${escape(profile.name)} · ${escape(profile.title)}</h3><p class="prose">${escape(profile.about)}</p><p class="prose">${escape(t("workflow"))}</p></article><article class="info-panel"><h3>${escape(t("nextRole"))}</h3><p>${escape(profile.looking)}</p><p>${escape(profile.location)}</p></article></div>`;
  $("#contact-content").innerHTML=`<div class="info-panel"><div class="contact-actions"><button class="button secondary" data-action="copy">${icon("copy")} ${escape(t("copy"))}</button>${Object.entries(profile.links).filter(([,url])=>/^https?:\/\//.test(url)||/^assets\/[\w./-]+\.pdf$/i.test(url)).map(([label,url])=>`<a class="button secondary" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${icon(label)} ${escape(label)}</a>`).join("")}</div></div>`;
  renderPipeline(); renderFilters(); renderProjects();
}
const matchesDomain = (p,f) => f==="all" || (f==="progress"?p.status==="WIP"||p.status==="ACTIVE":p.domains.includes(f));
function renderFilters() {
  const options=[["all",t("all")],...domains.map((d,i)=>[d,t("domains")[i]]),["progress",t("progress")]];
  $("#filters").innerHTML=options.map(([id,label])=>`<button class="filter" data-filter="${escape(id)}" aria-pressed="${filter===id}">${escape(label)} <b>${projects.filter(p=>matchesDomain(p,id)).length}</b></button>`).join("");
}
function visibleProjects() {
  const words=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return projects.filter(p=>matchesDomain(p,filter)&&words.every(w=>[p.id,p.title,p.summary,p.rev,p.status,...p.tags,...p.domains,...p.specs.flat()].join(" ").toLowerCase().includes(w)))
    .sort((a,b)=>sort==="newest"?b.year-a.year||a.id.localeCompare(b.id):sort==="complexity"?b.complexity-a.complexity||b.rev.localeCompare(a.rev):a.id.localeCompare(b.id));
}
const status = s => `<span class="status ${escape(s.toLowerCase())}">${escape(s)}</span>`;
function renderProjects() {
  const list=visibleProjects(), root=$("#project-results");
  if(!list.length) { root.innerHTML=`<div class="empty">${escape(t("noResults"))}</div>`; return; }
  if(view==="table") {
    root.innerHTML=`<div class="table-wrap"><table><thead><tr><th>ID</th><th>Title</th><th>MCU / stack</th><th>Domain</th><th>Rev</th><th>Status</th><th>Year</th></tr></thead><tbody>${list.map(p=>`<tr><td>${escape(p.id)}</td><td><button class="case-link" data-open="${p.id}">${escape(p.title)} ${icon("arrow-right")}</button></td><td>${escape(p.tags[0])}</td><td>${escape(p.domains[0])}</td><td>${escape(p.rev)}</td><td>${status(p.status)}</td><td>${p.year}</td></tr>`).join("")}</tbody></table></div>`;return;
  }
  root.innerHTML=`<div class="project-grid">${list.map(p=>`<article class="project-card">
    <div class="card-media">${p.image?`<img loading="lazy" src="${escape(p.image)}" alt="${escape(p.title)}">`:illustration(p.art)}<span class="rev-tag">REV ${escape(p.rev)}</span></div>
    <div class="card-body"><div class="card-meta"><span class="project-id">${escape(p.id)}</span>${status(p.status)}</div>
    <h3>${escape(p.title)}</h3><p>${escape(p.summary)}</p>
    <div class="chips">${p.tags.slice(0,5).map(tag=>`<span class="chip">${escape(tag)}</span>`).join("")}</div>
    <div class="card-footer"><span>${p.year}</span><button class="case-link" data-open="${p.id}">${escape(t("caseStudy"))} ${icon("arrow-right")}</button></div></div>
    </article>`).join("")}</div>`;
}
function table(rows,heads=[]) {
  return `<div class="table-wrap spec-table"><table>${heads.length?`<thead><tr>${heads.map(h=>`<th>${escape(h)}</th>`).join("")}</tr></thead>`:""}<tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${escape(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function section(title,html) { return `<section class="case-section"><h3>${escape(title)}</h3>${html}</section>`; }
function revisionRows(p) {
  return p.revisions;
}
function openProject(id) {
  const p=projects.find(x=>x.id===id); if(!p) return;
  activeProject=p;
  if($("#palette-dialog").open) $("#palette-dialog").close();
  const idx=projects.indexOf(p), labels=p.blocks.map(b=>b[0]);
  const descriptions=p.blocks.map(b=>b[1]);
  const links=Object.entries(p.links||{}).filter(([,v])=>/^https?:\/\//.test(v));
  $("#case-content").innerHTML=`<div class="dialog-head"><div><div class="eyebrow">${escape(p.id)} / ${escape(t("caseLabel"))}</div><h2>${escape(p.title)}</h2></div><button class="icon-button" data-close="case-dialog" aria-label="${escape(t("close"))}">${icon("close")}</button></div>
    <div class="chips">${status(p.status)} <span class="chip">REV ${escape(p.rev)}</span><span class="chip">${p.year}</span><span class="chip">[PLACEHOLDER: role / team]</span><span class="chip">[PLACEHOLDER: time / BOM cost]</span></div>
    <p class="micro">${escape(t("sample"))}</p>
    ${links.length?`<div class="contact-actions">${links.map(([l,u])=>`<a class="case-link" href="${escape(u)}" target="_blank" rel="noopener noreferrer">${escape(l)} ${icon("external")}</a>`).join("")}</div>`:""}
    ${section(t("overview"),[["problem",p.problem],["constraints",p.constraints],["solution",p.solution]].map(([k,v])=>`<p><strong>${escape(t(k))} · </strong>${escape(v)}</p>`).join(""))}
    ${section(t("specs"),table(p.specs,[t("parameter"),t("value")]))}
    ${section(t("architecture"),`<div class="diagram" role="group" aria-label="System blocks">${labels.map((l,i)=>`<button data-block="${i}" aria-pressed="${i===0}">${escape(l)}</button>`).join('<span aria-hidden="true">→</span>')}</div><p id="block-description">${escape(descriptions[0])}</p>`)}
    ${section(t("hardware"),`<p>${escape(p.hardware)}</p>`)}
    ${section(t("firmware"),`<p>${escape(p.firmware)}</p>`)}
    ${section(t("mechanical"),`<p>${escape(p.mechanical)}</p>`)}
    ${section(t("bom"),table(p.bom,["component","part","package","purpose","qty"].map(t)))}
    ${section(t("revisions"),revisionRows(p).map(([rev,label,issue,cause,fix])=>`<div class="revision"><strong>v${escape(rev)} / ${escape(label)}</strong><p><b>${escape(t("issue"))} · </b>${escape(issue)}</p><p><b>${escape(t("cause"))} · </b>${escape(cause)}</p><p><b>${escape(t("fix"))} · </b>${escape(fix)}</p></div>`).join(""))}
    ${section(t("gallery"),`<div class="case-gallery">${t("galleryLabels").map((l,i)=>p.gallery?.[i]?`<figure><img loading="lazy" src="${escape(p.gallery[i])}" alt="${escape(l)}"><figcaption>${escape(l)}</figcaption></figure>`:`<div class="gallery-slot">[PLACEHOLDER]<br>${escape(l)}</div>`).join("")}</div>`)}
    <div class="case-nav"><button class="case-link" data-open="${projects[(idx+projects.length-1)%projects.length].id}">← ${escape(t("previous"))}</button><button class="case-link" data-open="${projects[(idx+1)%projects.length].id}">${escape(t("next"))} →</button></div>`;
  const dialog=$("#case-dialog"); dialog.setAttribute("aria-label",p.title);
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector("[data-close]").focus();
  const descriptionsByBlock=descriptions;
  $$(".diagram [data-block]").forEach(b=>b.addEventListener("click",()=>{
    $$(".diagram [data-block]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    $("#block-description").textContent=descriptionsByBlock[+b.dataset.block];
  }));
}
function paletteCommands() {
  return [
    ...sections.map(k=>({label:t(k),kind:"Section",run:()=>{location.hash=k;}})),
    ...projects.map(p=>({label:p.title,kind:p.id,terms:[...p.tags,...p.domains].join(" "),run:()=>openProject(p.id)})),
    {label:"GitHub",kind:"Link",run:()=>window.open(profile.links.GitHub,"_blank","noopener,noreferrer")},
    ...Object.entries(profile.links).filter(([k,v])=>k!=="GitHub"&&/^https?:\/\//.test(v)).map(([k,v])=>({label:k,kind:"Link",run:()=>window.open(v,"_blank","noopener,noreferrer")})),
    {label:t("copy"),kind:"Action",run:copyEmail},
    {label:"Toggle dark / light",kind:"Theme",run:()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark")},
    {label:"Use system theme",kind:"Theme",run:()=>setTheme("system")},
    {label:"Switch English / Czech",kind:"Language",run:toggleLanguage}
  ];
}
function renderPalette() {
  const q=$("#palette-search").value.toLowerCase().trim();
  commands=paletteCommands().filter(c=>[c.label,c.kind,c.terms||""].join(" ").toLowerCase().includes(q));
  selectedCommand=Math.max(0,Math.min(selectedCommand,commands.length-1));
  $("#palette-results").innerHTML=commands.length?commands.map((c,i)=>`<button class="palette-option" role="option" aria-selected="${i===selectedCommand}" data-command="${i}"><span>${escape(c.label)}</span><span class="micro">${escape(c.kind)}</span></button>`).join(""):`<p class="empty">No results</p>`;
}
function openPalette() {
  if($("#case-dialog").open||$("#menu-dialog").open) return;
  if(!$("#palette-dialog").open) $("#palette-dialog").showModal();
  $("#palette-search").value=""; selectedCommand=0; renderPalette(); $("#palette-search").focus();
}
function runCommand(i) { const c=commands[i]; if(!c) return; $("#palette-dialog").close(); c.run(); }
function toggleLanguage() { lang=lang==="en"?"cs":"en"; save("language",lang); renderStatic(); }
hydrateIcons();
setTheme(read("theme",document.documentElement.dataset.theme||"dark"));
renderStatic();
$("#theme-toggle").addEventListener("click",()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark"));
$("#language-toggle").addEventListener("click",toggleLanguage);
$("#open-palette").addEventListener("click",openPalette);
$("#open-menu").addEventListener("click",()=>{$("#menu-dialog").showModal();$("#open-menu").setAttribute("aria-expanded","true");});
$("#menu-dialog").addEventListener("close",()=>$("#open-menu").setAttribute("aria-expanded","false"));
$("#project-search").addEventListener("input",e=>{query=e.target.value;renderProjects();});
$("#sort").addEventListener("change",e=>{sort=e.target.value;renderProjects();});
function setView(v) {
  view=v;
  for(const [id,value] of [["grid-view","grid"],["table-view","table"]]) {
    $("#"+id).classList.toggle("selected",v===value); $("#"+id).setAttribute("aria-pressed",String(v===value));
  }
  renderProjects();
}
$("#grid-view").addEventListener("click",()=>setView("grid"));
$("#table-view").addEventListener("click",()=>setView("table"));
$("#palette-search").addEventListener("input",()=>{selectedCommand=0;renderPalette();});
document.addEventListener("click",e=>{
  const b=e.target.closest("button,a");
  if(!b) { const card=e.target.closest(".project-card"); if(card) openProject(card.querySelector("[data-open]").dataset.open); return; }
  if(b.dataset.filter!==undefined) { filter=b.dataset.filter;renderFilters();renderProjects();$$("[data-filter]").find(x=>x.dataset.filter===filter)?.focus(); }
  if(b.dataset.open) openProject(b.dataset.open);
  if(b.dataset.close) $("#"+b.dataset.close).close();
  if(b.dataset.command!==undefined) runCommand(+b.dataset.command);
  if(b.dataset.action==="copy") copyEmail();
  if(b.hasAttribute("data-menu-link")) $("#menu-dialog").close();
});
document.addEventListener("keydown",e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k") {e.preventDefault();openPalette();}
  if($("#palette-dialog").open && ["ArrowDown","ArrowUp","Enter"].includes(e.key)) {
    e.preventDefault();
    if(e.key==="Enter") {runCommand(selectedCommand);return;}
    selectedCommand=commands.length?(selectedCommand+(e.key==="ArrowDown"?1:-1)+commands.length)%commands.length:0;
    renderPalette(); $$(".palette-option")[selectedCommand]?.scrollIntoView({block:"nearest"});
  }
});
// Native dialogs provide focus containment and Escape handling.
$$("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d) d.close();}));
// Follow OS changes when the system theme is selected in the command palette.
matchMedia("(prefers-color-scheme: light)").addEventListener("change",e=>{
  if(read("theme","dark")==="system") setTheme("system");
});
