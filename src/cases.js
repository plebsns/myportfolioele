import {projects} from "./data.js";
import {buildState} from "./build-status.js";
import {illustration} from "./art.js";
import {escape as esc,t,icon,status} from "./ui.js";
import {galleryLabels,galleryDrawing} from "./case-extras.js";
import {layerInspector,sourcePanel,bomExport} from "./inspection-tools.js";

export function copyButton(value,label="Copy"){
  return `<button class="copy-mini" data-copy-text="${esc(value)}" aria-label="${esc(label)}">${esc(label)}</button>`;
}
function section(title,html){
  return `<section class="theater-section"><h2>${esc(title)}</h2>${html}</section>`;
}
function specRows(rows){
  return `<div class="spec-list">${rows.map(([key,value])=>`<div class="spec-row copy-row"><span><b>${esc(key)}</b><br>${esc(value)}</span>${copyButton(key+": "+value,"Copy spec")}</div>`).join("")}</div>`;
}
function bomRows(rows){
  return `<div class="table-wrap"><table><thead><tr><th>Component</th><th>Part / value</th><th>Package</th><th>Purpose</th><th>Qty</th><th>Copy</th></tr></thead><tbody>
    ${rows.map(r=>`<tr>${r.map(v=>`<td>${esc(v)}</td>`).join("")}<td>${copyButton(r.join(" | "),"Copy row")}</td></tr>`).join("")}</tbody></table></div>`;
}
// Conceptual drawings make the comparison useful even before real revision photos are supplied.
function revisionDrawing(p,refined){
  const rev=refined?p.revisions.at(-1):p.revisions[0],label=refined?'Refined':'Earlier';
  const lines=String(refined?rev[4]:rev[2]).match(/.{1,55}(?:\s|$)/g)||[];
  const nodes=p.blocks.slice(0,3);
  return `<svg viewBox="0 0 640 360" role="img" aria-label="${label} revision concept" xmlns="http://www.w3.org/2000/svg">
    <rect width="640" height="360" fill="#e7e9d8"/><g fill="#425347" font-family="monospace" font-size="15">
    <text x="24" y="32">${label.toUpperCase()} / REV ${esc(rev[0])}</text>
    ${nodes.map(([name],i)=>`<g transform="translate(${25+i*205} 85)"><rect width="180" height="85" rx="10" fill="${refined?'#b9d1b3':'#dfc5a5'}" stroke="#52675a" stroke-width="2"/><text x="90" y="47" text-anchor="middle">${esc(name)}</text></g>`).join("")}
    <path d="M205 128h25m180 0h25" stroke="#52675a" stroke-width="3"/>
    <text x="24" y="215">${refined?'CHANGE APPLIED':'OBSERVED ISSUE'}</text>
    ${lines.slice(0,4).map((l,i)=>`<text x="24" y="${246+i*23}">${esc(l.trim())}</text>`).join("")}</g></svg>`;
}
function compare(p){
  const kind=p.domains.includes("3D Printing & CAD")?"cad":"pcb";
  const before=p.comparison?.before,after=p.comparison?.after;
  const imagePath=s=>typeof s==="string"&&/^assets\/[\w./-]+$/.test(s);
  const earlier=imagePath(before)?`<img src="${esc(before)}" alt="Earlier revision">`:revisionDrawing(p,false);
  const refined=imagePath(after)?`<img src="${esc(after)}" alt="Refined revision">`:revisionDrawing(p,true);
  return section("Revision comparison",`<p>Drag the divider or use the arrow keys to compare these illustrative revision diagrams.</p>
    <div class="revision-compare">
      <div class="compare-layer">${refined}</div>
      <div class="compare-layer before">${earlier}</div>
      <div class="compare-divider"></div>
      <input type="range" min="0" max="100" value="50" data-compare aria-label="Earlier revision visibility">
    </div><div class="compare-labels"><span>v1 / Earlier</span><span>v2 / Refined</span></div>`);
}
export function projectBody(p){
  const idx=projects.indexOf(p),state=buildState[p.id],links=Object.entries(p.links||{})
    .filter(([,v])=>/^https?:\/\//.test(v)||/^assets\/[\w./-]+$/.test(v));
  const visual=p.image?`<img src="${esc(p.image)}" alt="${esc(p.title)}">`:illustration(p.art);
  return `<div class="theater-intro"><div class="eyebrow">${esc(p.id)} / BUILD CASE STUDY</div>
      <h1 id="theater-title" tabindex="-1">${esc(p.title)}</h1><p>${esc(p.summary)}</p>
      <div class="chips">${status(p.status)} <span class="chip">REV ${esc(p.rev)}</span><span class="chip">${p.year}</span></div>
    </div>
    <div class="theater-layout"><div class="theater-main">
      <figure class="theater-panel"><div class="theater-visual">${visual}</div><figcaption class="visual-caption">${p.image?"Project assembly":"Illustrated system overview · workshop sample"}</figcaption></figure>
      ${section("Overview",`<p><b>Problem</b> · ${esc(p.problem)}</p><p><b>Constraints</b> · ${esc(p.constraints)}</p><p><b>Solution</b> · ${esc(p.solution)}</p>`)}
      ${section("System architecture",`<div class="diagram" role="group" aria-label="System blocks">${p.blocks.map(([l],i)=>`<button data-system-block="${i}" aria-pressed="${i===0}">${esc(l)}</button>`).join('<span aria-hidden="true">→</span>')}</div><p id="block-description">${esc(p.blocks[0][1])}</p>`)}
      ${section("Hardware & PCB",`<p>${esc(p.hardware)}</p>`)}
      ${section("Firmware & control",`<p>${esc(p.firmware)}</p>`)}
      ${sourcePanel(p)}
      ${layerInspector(p)}
      ${section("Mechanical & 3D printing",`<p>${esc(p.mechanical)}</p><p><a class="case-link" data-route href="#file/mount-stl">Inspect the bench mount STL →</a> · <a class="case-link" data-route href="#file/mount-scad">OpenSCAD source →</a></p>`)}
      ${section("Bill of materials",`${bomRows(p.bom)}<p>${bomExport(p)}</p>`)}
      ${compare(p)}
      ${section("Revision history & debugging",p.revisions.map(([rev,label,issue,cause,fix])=>`<div class="revision"><strong>v${esc(rev)} / ${esc(label)}</strong><p><b>Observed</b> · ${esc(issue)}</p><p><b>Root cause</b> · ${esc(cause)}</p><p><b>Fix</b> · ${esc(fix)}</p></div>`).join(""))}
      ${section("Inspection gallery",`<div class="case-gallery">${galleryLabels.map((l,i)=>`<button class="gallery-thumb" data-gallery="${i}" aria-label="Inspect ${esc(l)}">${p.gallery?.[i]?`<img src="${esc(p.gallery[i])}" alt="${esc(l)}">`:galleryDrawing(p,i)}<span>${esc(l)}</span></button>`).join("")}</div>`)}
      <div class="theater-nav"><a class="case-link" data-route href="#project/${projects[(idx+projects.length-1)%projects.length].id.toLowerCase()}">← Previous build</a><a class="case-link" data-route href="#project/${projects[(idx+1)%projects.length].id.toLowerCase()}">Next build →</a></div>
    </div><aside class="theater-side">
      <div class="info-panel"><h2>At a glance</h2><p class="build-stage ${p.status!=="VERIFIED"?"is-active":""}">${esc(state?.label||p.status)}</p><div class="chips">${status(p.status)} <span class="chip">REV ${esc(p.rev)}</span></div>${specRows(p.specs)}</div>
      <div class="info-panel"><h2>BOM highlights</h2><p>${esc(p.bom.map(r=>r[0]).join(" · "))}</p>${bomExport(p)}</div>
      <div class="info-panel"><h2>Build resources</h2><div class="theater-actions">
        <a class="button secondary" data-route href="#demo/${p.id.toLowerCase()}">▷ Demo preview</a>
        <button class="bookmark-button" data-bookmark="${p.id}">☆ Save build</button>
        <a class="button secondary" data-route href="#file/${p.domains.includes("3D Printing & CAD")?"fit-coupon":p.domains.includes("PCB & Electronics")?"pcb-review":"pinout"}">Related files →</a>
        ${links.map(([l,u])=>`<a class="case-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(l)} ↗</a>`).join("")}
      </div></div>
    </aside></div>`;
}
export function selectBlock(p,index){
  const block=p.blocks[index];if(!block)return;
  document.querySelectorAll("[data-system-block]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.systemBlock===index)));
  document.querySelector("#block-description").textContent=block[1];
}
