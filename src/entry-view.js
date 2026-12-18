import {state} from "./platform-store.js";
import {$,escape as esc} from "./ui.js";
import {copyButton} from "./cases.js";
import {projectFiles} from "./workshop-resources.js";
export function entryView(t){
  const idx=state.tutorials.indexOf(t),related=state.projects.find(p=>p.id===t.project);
  return `<div class="theater-intro"><div class="eyebrow">${esc(t.category)} / FIELD NOTES</div>
    <h1 id="theater-title" tabindex="-1">${esc(t.title)}</h1><p>${esc(t.summary)}</p>
    <div class="chips"><span class="chip">${esc(t.difficulty)}</span><span class="chip">${esc(t.time)}</span></div></div>
    <div class="theater-layout"><div class="theater-main">
      <section class="theater-section"><h2>Bench context</h2><p>${esc(t.notes)}</p></section>
      ${t.paragraphs?.length?`<section class="theater-section"><h2>From the notebook</h2>${t.paragraphs.map(p=>`<p>${esc(p)}</p>`).join("")}</section>`:""}
      <section class="theater-section"><h2>${t.category==="Tutorial"?"Step-by-step procedure":"Notebook walkthrough"}</h2>
        ${t.steps.map(([title,body,code],i)=>`<article class="entry-step"><h3>${i+1}. ${esc(title)}</h3><p>${esc(body)}</p>
          ${code?`<div class="copyable-code"><div class="copy-row"><span class="micro">EXAMPLE</span>${copyButton(code,"Copy snippet")} <button class="copy-mini" data-snippet-target="entry-code-${i}" data-name="${esc(t.id)}-step-${i+1}.txt">Download</button></div><pre id="entry-code-${i}">${esc(code)}</pre></div>`:""}</article>`).join("")}</section>
      <section class="theater-section"><h2>Common pitfalls</h2><p>${esc(t.pitfalls)}</p></section>
      <div class="theater-nav">${[-1,1].map((dir)=>{const n=state.tutorials[(idx+dir+state.tutorials.length)%state.tutorials.length];return `<a class="case-link" data-route href="#tutorial/${esc(n.id)}">${dir<0?"← Previous entry":"Next entry →"}</a>`}).join("")}</div>
    </div><aside class="theater-side"><div class="info-panel"><h2>Parts & tools</h2><ul>${t.parts.map(p=>`<li>${esc(p)}</li>`).join("")}</ul></div>
      ${related?`<div class="info-panel"><h2>Related build</h2><a class="case-link" data-route href="#project/${related.id.toLowerCase()}">${esc(related.title)} →</a>
      <h3>Download source</h3>${(related.sources||projectFiles[related.id]||[]).map(([name,path])=>`<p><a class="case-link" href="${esc(path)}" download>${esc(name)} ↓</a></p>`).join("")}
      ${t.category==="Video Guide"?`<p><a class="button secondary" data-route href="#demo/${related.id.toLowerCase()}">▷ Play illustrated preview</a></p>`:""}</div>`:""}</aside></div>`;
}
