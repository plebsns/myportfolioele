import {projects} from "./data.js";
import {buildState} from "./build-status.js";
import {illustration} from "./art.js";
import {escape as esc,t,icon,status} from "./ui.js";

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
  return `<div class="spec-list">${rows.map(r=>`<div class="spec-row copy-row"><span><b>${esc(r[0])}</b> · ${esc(r[1])}<br>${esc(r[2])} · ${esc(r[3])} · Qty ${esc(r[4])}</span>${copyButton(r.join(" | "),"Copy row")}</div>`).join("")}</div>`;
}
// Conceptual drawings make the comparison useful even before real revision photos are supplied.
function revisionDrawing(kind,refined){
  const ink="#52675a", accent=refined?"#398360":"#b77b45";
  const label=refined?"Refined concept":"Earlier concept";
  const drawing=kind==="cad"
    ?`<path d="M110 100h420v165H110z" fill="#b5c5a7" stroke="${ink}" stroke-width="3"/>
       <circle cx="320" cy="181" r="${refined?54:43}" fill="#f2e7d3" stroke="${accent}" stroke-width="5"/>
       <circle cx="320" cy="181" r="44" fill="none" stroke="#667363" stroke-dasharray="6 5" stroke-width="2"/>
       <path d="M205 181h230M320 75v212" stroke="${ink}" stroke-dasharray="5 6" opacity=".6"/>
       <text x="320" y="306" text-anchor="middle">${refined?"Clearance added to bore":"Tight insert bore"}</text>`
    :`<g stroke="${ink}" stroke-width="4" fill="none" stroke-linejoin="round">
       <path d="M65 165h110m95 0h95m95 0h100"/>
       <rect x="175" y="132" width="95" height="66" rx="8" fill="#c6d4ba"/>
       <rect x="365" y="132" width="95" height="66" rx="8" fill="#d9c8a9"/>
       <path d="${refined?"M125 165V75h150":"M315 165v-65h60"}"/>
       ${refined?'<rect x="275" y="48" width="100" height="54" rx="8" fill="#c6d4ba"/><path d="M375 75h130v90"/>':""}
       </g><g font-size="16"><text x="222" y="171" text-anchor="middle">Driver</text>
       <text x="412" y="171" text-anchor="middle">Motor</text>
       <text x="320" y="275" text-anchor="middle">${refined?"Separate logic rail + bulk cap":"Shared supply path"}</text>
       ${refined?'<text x="325" y="80" text-anchor="middle">Logic</text>':""}</g>`;
  return `<svg viewBox="0 0 640 360" role="img" aria-label="${label} schematic" xmlns="http://www.w3.org/2000/svg">
    <rect width="640" height="360" fill="#e7e9d8"/>
    <g fill="#425347" font-family="monospace" font-size="14"><text x="24" y="30">${label.toUpperCase()} / SAMPLE</text>${drawing}</g></svg>`;
}
function compare(p){
  const kind=p.domains.includes("3D Printing & CAD")?"cad":"pcb";
  const before=p.comparison?.before,after=p.comparison?.after;
  const imagePath=s=>typeof s==="string"&&/^assets\/[\w./-]+$/.test(s);
  const earlier=imagePath(before)?`<img src="${esc(before)}" alt="Earlier revision">`:revisionDrawing(kind,false);
  const refined=imagePath(after)?`<img src="${esc(after)}" alt="Refined revision">`:revisionDrawing(kind,true);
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
      <figure class="theater-panel"><div class="theater-visual">${visual}</div><figcaption class="visual-caption">${p.image?"Project assembly":"[PLACEHOLDER: original illustration · replace with build photos]"}</figcaption></figure>
      ${section("Overview",`<p><b>Problem</b> · ${esc(p.problem)}</p><p><b>Constraints</b> · ${esc(p.constraints)}</p><p><b>Solution</b> · ${esc(p.solution)}</p>`)}
      ${section("System architecture",`<div class="diagram" role="group" aria-label="System blocks">${p.blocks.map(([l],i)=>`<button data-system-block="${i}" aria-pressed="${i===0}">${esc(l)}</button>`).join('<span aria-hidden="true">→</span>')}</div><p id="block-description">${esc(p.blocks[0][1])}</p>`)}
      ${section("Hardware & PCB",`<p>${esc(p.hardware)}</p>`)}
      ${section("Firmware & control",`<p>${esc(p.firmware)}</p>`)}
      ${section("Mechanical & 3D printing",`<p>${esc(p.mechanical)}</p>`)}
      ${p.comparison||["robot","pcb","gripper","dryer"].includes(p.art)?compare(p):""}
      ${section("Revision history & debugging",p.revisions.map(([rev,label,issue,cause,fix])=>`<div class="revision"><strong>v${esc(rev)} / ${esc(label)}</strong><p><b>Observed</b> · ${esc(issue)}</p><p><b>Root cause</b> · ${esc(cause)}</p><p><b>Fix</b> · ${esc(fix)}</p></div>`).join(""))}
      ${section("Gallery",`<div class="case-gallery">${["Assembly","PCB top","PCB bottom","Wiring","CAD","Test capture"].map((l,i)=>p.gallery?.[i]?`<button class="gallery-thumb" data-gallery="${i}"><img src="${esc(p.gallery[i])}" alt="${esc(l)}"></button>`:`<div class="gallery-slot">[PLACEHOLDER]<br>${l}</div>`).join("")}</div>`)}
      <div class="theater-nav"><a class="case-link" data-route href="#project/${projects[(idx+projects.length-1)%projects.length].id.toLowerCase()}">← Previous build</a><a class="case-link" data-route href="#project/${projects[(idx+1)%projects.length].id.toLowerCase()}">Next build →</a></div>
    </div><aside class="theater-side">
      <div class="info-panel"><h2>At a glance</h2><p class="build-stage ${p.status!=="VERIFIED"?"is-active":""}">${esc(state?.label||p.status)}</p><div class="chips">${status(p.status)} <span class="chip">REV ${esc(p.rev)}</span></div>${specRows(p.specs)}</div>
      <div class="info-panel"><h2>BOM highlights</h2>${bomRows(p.bom)}</div>
      <div class="info-panel"><h2>Build resources</h2><div class="theater-actions">
        <a class="button secondary" data-route href="#demo/${p.id.toLowerCase()}">▷ Demo preview</a>
        <button class="bookmark-button" data-bookmark="${p.id}">☆ Save build</button>
        <a class="button secondary" data-route href="#file/${p.domains.includes("3D Printing & CAD")?"fit-coupon":p.domains.includes("PCB & Electronics")?"pcb-review":"pinout"}">Related files →</a>
        ${links.map(([l,u])=>`<a class="case-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(l)} ↗</a>`).join("")}
      </div>${links.length?"":'<p class="micro">[PLACEHOLDER: project links]</p>'}</div>
    </aside></div>`;
}
export function selectBlock(p,index){
  const block=p.blocks[index];if(!block)return;
  document.querySelectorAll("[data-system-block]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.systemBlock===index)));
  document.querySelector("#block-description").textContent=block[1];
}
