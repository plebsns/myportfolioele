import {projects,domains} from "./data.js";
import {illustration} from "./art.js";
import {buildState} from "./build-status.js";
import {isSaved,savedBuilds} from "./workshop.js";
import {$,$$,escape,t,icon,status} from "./ui.js";
import {buildKinds} from "./workshop-resources.js";
let filter="all",query="",sort="featured",view="grid",kind="All";
const projectKind=p=>p.status==="VERIFIED"?"Finished":buildKinds[p.id]==="Finished"?"In Progress":buildKinds[p.id]||"In Progress";
const matchesDomain = (p,f) => f==="all" || (f==="saved"?isSaved(p.id):f==="progress"?p.status==="WIP"||p.status==="ACTIVE":p.domains.includes(f));
export function renderFilters() {
  const kinds=["All","Finished","In Progress","Experiment","Test Print"];
  $("#status-filters").innerHTML=kinds.map(k=>`<button class="filter-pill ${kind===k?"selected":""}" data-build-kind="${k}" aria-pressed="${kind===k}">${k}</button>`).join("");
  const options=[["all",t("all")],...domains.map((d,i)=>[d,t("domains")[i]]),["progress",t("progress")],["saved","Saved"]];
  $("#filters").innerHTML=options.map(([id,label])=>`<button class="filter" data-filter="${escape(id)}" aria-pressed="${filter===id}">${escape(label)} <b>${projects.filter(p=>matchesDomain(p,id)).length}</b></button>`).join("");
}
function visibleProjects() {
  const words=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return projects.filter(p=>matchesDomain(p,filter)&&(kind==="All"||projectKind(p)===kind||kind==="In Progress"&&p.status!=="VERIFIED")&&words.every(w=>[p.id,p.title,p.summary,p.rev,p.status,...p.tags,...p.domains,...p.specs.flat()].join(" ").toLowerCase().includes(w)))
    .sort((a,b)=>sort==="newest"?b.year-a.year||a.id.localeCompare(b.id):sort==="complexity"?b.complexity-a.complexity||b.rev.localeCompare(a.rev):a.id.localeCompare(b.id));
}

export function renderProjects() {
  const list=visibleProjects(), root=$("#project-results");
  if(!list.length) { root.innerHTML=`<div class="empty">${escape(t("noResults"))}</div>`; return; }
  if(view==="table") {
    root.innerHTML=`<div class="table-wrap"><table><thead><tr><th>ID</th><th>Title</th><th>MCU / stack</th><th>Domain</th><th>Rev</th><th>Status</th><th>Year</th></tr></thead><tbody>${list.map(p=>`<tr><td>${escape(p.id)}</td><td><button class="case-link" data-open="${p.id}">${escape(p.title)} ${icon("arrow-right")}</button></td><td>${escape(p.tags[0])}</td><td>${escape(p.domains[0])}</td><td>${escape(p.rev)}</td><td>${status(p.status)}</td><td>${p.year}</td></tr>`).join("")}</tbody></table></div>`;return;
  }
  root.innerHTML=`<div class="project-grid">${list.map(p=>`<article class="project-card ${p.status!=="VERIFIED"?"is-wip":""}" data-reveal>
    <div class="card-media">${p.image?`<img loading="lazy" src="${escape(p.image)}" alt="${escape(p.title)}">`:illustration(p.art)}<span class="rev-tag">REV ${escape(p.rev)}</span></div>
    <div class="card-body"><div class="card-meta"><span class="project-id">${escape(p.id)}</span>${status(p.status)}</div>
    <h3>${escape(p.title)}</h3><span class="build-stage ${p.status!=="VERIFIED"?"is-active":""}">${escape(buildState[p.id]?.label||p.status)}</span><p>${escape(p.summary)}</p>
    <div class="chips">${p.tags.slice(0,5).map(tag=>`<span class="chip">${escape(tag)}</span>`).join("")}</div>
    <div class="card-footer"><span>${p.year}</span><button class="case-link" data-open="${p.id}">${escape(t("caseStudy"))} ${icon("arrow-right")}</button></div>
    <div class="card-tools"><button class="bookmark-button" data-bookmark="${p.id}" aria-pressed="${isSaved(p.id)}">${isSaved(p.id)?"★ Saved":"☆ Save build"}</button>
      <a class="case-link" data-route href="#demo/${p.id.toLowerCase()}">▷ Demo</a></div></div>
    </article>`).join("")}</div>`;
}

export function selectDomain(v){filter=v;renderFilters();renderProjects();document.dispatchEvent(new CustomEvent("portfolio:domain",{detail:v}))}
export function refreshSaved(){renderFilters();if(filter==="saved")renderProjects()}
export function initProjects(){
  renderFilters();renderProjects();
  $("#status-filters").addEventListener("click",e=>{const b=e.target.closest("[data-build-kind]");if(b){kind=b.dataset.buildKind;renderFilters();renderProjects()}});
  $("#project-search").addEventListener("input",e=>{query=e.target.value;renderProjects()});
  $("#sort").addEventListener("change",e=>{sort=e.target.value;renderProjects()});
  for(const [id,v] of [["grid-view","grid"],["table-view","table"]]) $("#"+id).addEventListener("click",()=>{
    view=v;for(const [other,value] of [["grid-view","grid"],["table-view","table"]]){
      $("#"+other).classList.toggle("selected",v===value);$("#"+other).setAttribute("aria-pressed",String(v===value));
    }renderProjects();
  });
}
