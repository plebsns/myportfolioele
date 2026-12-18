import {projects} from "./data.js";
import {$,$$,escape,t,icon,status} from "./ui.js";
function table(rows,heads=[]) {
  return `<div class="table-wrap spec-table"><table>${heads.length?`<thead><tr>${heads.map(h=>`<th>${escape(h)}</th>`).join("")}</tr></thead>`:""}<tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${escape(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function section(title,html) { return `<section class="case-section"><h3>${escape(title)}</h3>${html}</section>`; }
function revisionRows(p) {
  return p.revisions;
}
export function openProject(id) {
  const p=projects.find(x=>x.id===id); if(!p) return;
  if($("#palette-dialog").open) $("#palette-dialog").close();
  const idx=projects.indexOf(p), labels=p.blocks.map(b=>b[0]);
  const descriptions=p.blocks.map(b=>b[1]);
  const links=Object.entries(p.links||{}).filter(([,v])=>/^https?:\/\//.test(v)||/^assets\/[\w./-]+$/.test(v));
  $("#case-content").innerHTML=`<div class="dialog-head"><div><div class="eyebrow">${escape(p.id)} / ${escape(t("caseLabel"))}</div><h2>${escape(p.title)}</h2></div><button class="icon-button" data-close="case-dialog" aria-label="${escape(t("close"))}">${icon("close")}</button></div>
    <div class="chips">${status(p.status)} <span class="chip">REV ${escape(p.rev)}</span><span class="chip">${p.year}</span><span class="chip">[PLACEHOLDER: role / team]</span><span class="chip">[PLACEHOLDER: time / BOM cost]</span></div>
    <p class="micro">${escape(t("sample"))}</p>
    ${links.length?`<div class="contact-actions">${links.map(([l,u])=>`<a class="case-link" href="${escape(u)}" target="_blank" rel="noopener noreferrer">${escape(l)} ${icon("external")}</a>`).join("")}</div>`:'<p class="micro">[PLACEHOLDER: GitHub / schematic / Gerbers / CAD / demo links]</p>'}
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
