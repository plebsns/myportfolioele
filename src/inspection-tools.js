import {$,escape as esc} from "./ui.js";
import {projectFiles} from "./workshop-resources.js";
import {saveButton} from "./saved.js";
const layers=[["top","Top Copper"],["bottom","Bottom"],["silk","Silkscreen"],["bom","BOM Highlights"]];
export function layerInspector(p){
  return `<section class="theater-section"><h2>PCB layer inspector</h2><p>Toggle layers in this conceptual board view for ${esc(p.id)}.</p>
    <div class="layer-controls">${layers.map(([id,name],i)=>`<label><input type="checkbox" data-layer="${id}" ${i<2?"checked":""}> ${name}</label>`).join("")}</div>
    <svg class="layer-board" viewBox="0 0 640 320" role="img" aria-label="Conceptual PCB layer view">
      <rect x="28" y="20" width="584" height="280" rx="18" fill="#174438" stroke="#6fa48a" stroke-width="3"/>
      <g data-layer-art="bottom" stroke="#72a9c5" stroke-width="5" fill="none" opacity=".8"><path d="M66 74h90l45 45h100l40 40h160l52 52M65 241h110l50-50h110l55 55h160"/></g>
      <g data-layer-art="top" stroke="#c99755" stroke-width="6" fill="none"><path d="M68 90h95l60 60h70M68 220h105l50-40h70M356 120h78l45-40h80M356 190h80l45 40h78"/></g>
      <g fill="#28343b" stroke="#b3c5a5" stroke-width="2"><rect x="274" y="109" width="90" height="91" rx="5"/><rect x="61" y="69" width="42" height="174" rx="5"/><rect x="530" y="63" width="44" height="184" rx="5"/></g>
      <g fill="#d2a766">${Array.from({length:6},(_,i)=>`<rect x="${279+i*14}" y="98" width="7" height="12"/><rect x="${279+i*14}" y="199" width="7" height="12"/>`).join("")}</g>
      <g data-layer-art="silk" fill="#e1ead5" font-family="monospace" font-size="15"><text x="284" y="161">U1</text><text x="58" y="59">J1</text><text x="528" y="52">J2</text><text x="120" y="276">${esc(p.id)} / CONCEPT</text></g>
      <g data-layer-art="bom" style="display:none" fill="#ffe5a0" font-family="monospace" font-size="15"><circle cx="320" cy="155" r="52" stroke="#ffe5a0" stroke-width="3" fill="none"/><text x="375" y="155">U1 · controller</text></g>
    </svg></section>`;
}
export function sourcePanel(p){
  const sources=p.sources||projectFiles[p.id]||[];
  return `<section class="theater-section"><h2>Firmware source</h2><p>Arduino-ESP32 3.x examples. Review the pin map and use a current-limited bench supply before connecting loads.</p>
    ${sources.length?`<div class="source-tabs">${sources.map(([name,path],i)=>`<button class="button secondary small-button" data-source="${esc(path)}" aria-pressed="${i===0}">${esc(name)}</button>`).join("")}</div>
      <div class="copyable-code"><div class="copy-row"><button class="copy-mini" data-copy-target="source-code">Copy</button><a id="source-download" class="case-link" href="${esc(sources[0][1])}" download>Download source</a></div><pre id="source-code">Loading source…</pre></div>`:"<p>No firmware release is associated with this build.</p>"}</section>`;
}
export async function loadSource(path){
  const pre=$("#source-code");if(!pre)return;
  const token=path;pre.dataset.source=token;
  try{
    const r=await fetch(path);if(!r.ok)throw Error();
    const text=await r.text();if(pre.dataset.source!==token)return;
    pre.textContent=text;$("#source-download").href=path;
  }catch{if(pre.dataset.source===token)pre.textContent="Source could not be loaded. Open the download link to retry."}
}
export function initInspectionTools(){
  document.addEventListener("change",e=>{
    if(!e.target.dataset.layer)return;
    const el=$('[data-layer-art="'+e.target.dataset.layer+'"]');if(el)el.style.display=e.target.checked?"":"none";
  });
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-source],[data-export-bom],[data-snippet-target]");if(!b)return;
    if(b.dataset.snippetTarget){
      const code=document.getElementById(b.dataset.snippetTarget)?.textContent;if(!code)return;
      const url=URL.createObjectURL(new Blob([code+"\n"],{type:"text/plain;charset=utf-8"}));
      const a=document.createElement("a");a.href=url;a.download=b.dataset.name||"snippet.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
    }
    if(b.dataset.source){
      document.querySelectorAll("button[data-source]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
      loadSource(b.dataset.source);return;
    }
    if(b.dataset.exportBom){
      const rows=JSON.parse(b.dataset.exportBom),csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
      const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
      const a=document.createElement("a");a.href=url;a.download=b.dataset.filename||"bom.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
  });
}
export function bomExport(p){
  return `<button class="button secondary small-button" data-export-bom="${esc(JSON.stringify([["Component","Part / value","Package","Purpose","Qty"],...p.bom]))}" data-filename="${esc(p.id)}-bom.csv">Export BOM CSV</button>`;
}
