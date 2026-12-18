import {profile,projects} from "./data.js";
import {notes,downloads,pinoutRows} from "./workspace-data.js";
import {projectBody,copyButton,selectBlock} from "./cases.js";
import {illustration} from "./art.js";
import {$,$$,escape as esc,icon} from "./ui.js";
import {closeDialog,syncBookmarks} from "./workshop.js";
import {parseRoute} from "./routes.js";

export const fileIds=downloads.map(f=>f[5]);
let requested=null,sequence=0,active=null,overviewY=null,demoTimer=null,demoStep=0;
const initialTitle=document.title;
const projectFor=id=>projects.find(p=>p.id.toLowerCase()===id.toLowerCase());
function parse(hash=location.hash){
  return parseRoute(hash);
}
export function openDetail(kind,id){
  const hash="#"+kind+"/"+String(id).toLowerCase();
  if(!parse(hash)||location.hash===hash)return;
  if(parse())history.replaceState(history.state,"",hash);
  else {
    overviewY=window.scrollY;
    history.pushState({portfolioDetail:true,returnHash:location.hash||"#projects"},"",hash);
  }
  syncRoute();
}
export function openProject(id){openDetail("project",id)}
function back(){
  if(history.state?.portfolioDetail){history.back();return}
  history.replaceState(null,"",location.pathname+location.search+"#projects");
  syncRoute().then(()=>$("#projects")?.scrollIntoView({behavior:"auto"}));
}
function stopDemo(){if(demoTimer){clearInterval(demoTimer);demoTimer=null}}
function noteBody(n){
  return `<div class="theater-intro"><div class="eyebrow">ENGINEERING NOTE / ${esc(n.id.toUpperCase())}</div>
    <h1 id="theater-title" tabindex="-1">${esc(n.title)}</h1><p>${esc(n.summary)}</p></div>
    <div class="theater-layout"><div class="theater-main">
      <section class="theater-section"><h2>Bench note</h2><p>${esc(n.detail)}</p></section>
      <section class="theater-section"><h2>Snippet</h2><div class="copyable-code"><div class="copy-row"><span class="micro">SAMPLE / ${esc(n.id)}</span>${copyButton(n.code,"Copy snippet")}</div><pre>${esc(n.code)}</pre></div></section>
      ${n.id==="bus"?`<section class="theater-section"><h2>Example CLI commands</h2>
        <div class="copyable-code"><div class="copy-row"><span class="micro">PlatformIO</span>${copyButton("pio run\npio device monitor -b 115200","Copy commands")}</div>
        <pre>pio run
pio device monitor -b 115200</pre></div></section>`:""}
    </div><aside class="theater-side"><div class="info-panel"><h2>Related build</h2>
      <a class="case-link" data-route href="#project/${n.project.toLowerCase()}">${esc(n.project)} →</a></div></aside></div>`;
}
function fileBody(file,id){
  const [title,format,rev,desc,url]=file;
  return `<div class="theater-intro"><div class="eyebrow">FILE LIBRARY / ${esc(format)}</div>
    <h1 id="theater-title" tabindex="-1">${esc(title)}</h1><p>${esc(desc)}</p></div>
    <div class="theater-layout"><div class="theater-main">
      <figure class="theater-panel"><div class="theater-visual">${id==="pcb-review"
        ?`<img src="assets/files/power-review.svg" alt="Sample conceptual power review diagram">`
        :`<div class="file-preview"><span>${esc(format)}</span><b>${esc(title)}</b></div>`}</div>
        <figcaption class="visual-caption">[PLACEHOLDER: sample release preview]</figcaption></figure>
      <section class="theater-section"><h2>Release notes</h2><p>${esc(desc)}</p>
        ${id==="pcb-review"?"<p>The archive contains a conceptual diagram and BOM. It is not a fabrication-ready Gerber package.</p>":""}</section>
      ${id==="pinout"?`<section class="theater-section"><h2>Example pinout</h2><div class="spec-list">${pinoutRows.map(row=>`<div class="spec-row copy-row"><span><b>${esc(row[0])}</b> · ${esc(row[1])}<br>${esc(row[2])}</span>${copyButton(row.join(" | "),"Copy pinout")}</div>`).join("")}</div></section>`:""}
    </div><aside class="theater-side"><div class="info-panel"><h2>File details</h2>
      <div class="chips"><span class="chip">${esc(format)}</span><span class="chip">${esc(rev)}</span></div>
      <a class="button primary" href="${esc(url)}" download data-download="${esc(title)}">Download file →</a>
    </div></aside></div>`;
}
function demoBody(p){
  const frames=p.blocks.slice(0,4);
  return `<div class="theater-intro"><div class="eyebrow">DEMO / ${esc(p.id)}</div>
    <h1 id="theater-title" tabindex="-1">${esc(p.title)} demo</h1><p>Illustrated walkthrough of the sample system.</p></div>
    <div class="theater-layout"><div class="theater-main"><div class="theater-panel">
      ${p.video&&/^assets\/[\w./-]+$/.test(p.video)
        ?`<video class="real-demo" controls preload="none" src="${esc(p.video)}">Video playback is unavailable.</video>`
        :`<div class="theater-visual demo-visual" id="demo-visual">${illustration(p.art)}</div>
          <div class="demo-progress" role="progressbar" aria-label="Walkthrough progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="demo-progress-fill"></i></div>
          <div class="demo-controls"><button class="button secondary" data-demo-play aria-pressed="false">▷ Play walkthrough</button>
            <p id="demo-caption" aria-live="polite">${esc(frames[0][0])} · ${esc(frames[0][1])}</p></div>`}
    </div></div><aside class="theater-side"><div class="info-panel"><h2>About this preview</h2>
      <p>[PLACEHOLDER: replace with a recorded video demo.] The walkthrough uses sample system blocks.</p>
      <a class="case-link" data-route href="#project/${p.id.toLowerCase()}">Open build →</a>
    </div></aside></div>`;
}
function render(route){
  let title="",label="",body="";
  if(route.kind==="project"){
    const p=projectFor(route.id);if(p){title=p.title;label=p.id;body=projectBody(p)}
  }else if(route.kind==="note"){
    const n=notes.find(x=>x.id===route.id);if(n){title=n.title;label="Notes";body=noteBody(n)}
  }else if(route.kind==="file"){
    const index=fileIds.indexOf(route.id);if(index>=0&&downloads[index]){title=downloads[index][0];label="Downloads";body=fileBody(downloads[index],route.id)}
  }else if(route.kind==="demo"){
    const p=projectFor(route.id);if(p){title=p.title+" demo";label=p.id;body=demoBody(p)}
  }
  if(!body){title="Detail not found";label="Unavailable";body='<div class="theater-intro"><h1 id="theater-title" tabindex="-1">Detail not found</h1><p>Return to the overview to choose another item.</p></div>'}
  $("#theater-content").innerHTML=`<header class="theater-header"><div class="shell theater-header-inner">
    <button class="theater-back" data-theater-back>← Back to overview</button>
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="#projects" data-theater-back>${esc(profile.name)} // LAB</a><span aria-hidden="true">/</span>
      <span>${route.kind==="project"||route.kind==="demo"?"Builds":route.kind==="note"?"Notes":"Downloads"}</span><span aria-hidden="true">/</span><span class="crumb-id">${esc(label)}</span></nav>
    </div></header><div class="shell theater-body">${body}</div>`;
  document.title=title+" — "+profile.name+" // LAB";
  syncBookmarks();demoStep=0;
}
async function syncRoute(){
  const route=parse(),key=route?.key||"overview";
  if(key===requested)return;
  requested=key;const token=++sequence,dialog=$("#theater-dialog");
  stopDemo();
  if(!route){
    active=null;await closeDialog(dialog);
    if(token!==sequence)return;
    document.title=initialTitle;
    if(overviewY!==null){window.scrollTo({top:overviewY,behavior:"auto"});overviewY=null}
    return;
  }
  const others=$$("dialog[open]").filter(d=>d!==dialog);
  await Promise.all(others.map(closeDialog));
  if(dialog.classList.contains("is-closing"))await closeDialog(dialog);
  if(token!==sequence)return;
  active=route;render(route);
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;$("#theater-title")?.focus({preventScroll:true});
}
function toggleDemo(button){
  if(!active||active.kind!=="demo")return;
  if(demoTimer){stopDemo();$("#demo-visual")?.removeAttribute("data-playing");button.textContent="▷ Resume walkthrough";button.setAttribute("aria-pressed","false");return}
  const p=projectFor(active.id);if(!p)return;
  const frames=p.blocks.slice(0,4);
  const paint=()=>{
    const [label,detail]=frames[demoStep];
    $("#demo-caption").textContent=label+" · "+detail;
    const progress=(demoStep+1)/frames.length*100;
    $("#demo-progress-fill").style.width=progress+"%";
    $(".demo-progress").setAttribute("aria-valuenow",String(progress));
    $("#demo-visual").dataset.step=String(demoStep);
  };
  paint();$("#demo-visual").setAttribute("data-playing","true");
  button.textContent="Ⅱ Pause walkthrough";button.setAttribute("aria-pressed","true");
  demoTimer=setInterval(()=>{
    if(demoStep>=frames.length-1){stopDemo();$("#demo-visual")?.removeAttribute("data-playing");demoStep=0;button.textContent="▷ Replay walkthrough";button.setAttribute("aria-pressed","false");return}
    demoStep++;paint();
  },2400);
}
export function initTheater(){
  $("#theater-dialog").addEventListener("cancel",e=>{e.preventDefault();back()});
  document.addEventListener("click",e=>{
    const card=e.target.closest("[data-card-route]");
    if(card&&!e.target.closest("button,a")&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
      const r=parse(card.dataset.cardRoute);if(r){openDetail(r.kind,r.id);return}
    }
    const b=e.target.closest("[data-route],[data-theater-back],[data-system-block],[data-gallery],[data-demo-play]");
    if(!b)return;
    if(b.hasAttribute("data-route")){
      if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const r=parse(b.getAttribute("href"));if(r){e.preventDefault();openDetail(r.kind,r.id)}return;
    }
    if(b.hasAttribute("data-theater-back")){e.preventDefault();back();return}
    if(b.dataset.systemBlock!==undefined&&active?.kind==="project")selectBlock(projectFor(active.id),+b.dataset.systemBlock);
    if(b.dataset.gallery!==undefined&&active?.kind==="project"){
      const p=projectFor(active.id),src=p?.gallery?.[+b.dataset.gallery];
      if(src){const visual=$("#theater-dialog .theater-visual");visual.innerHTML=`<img src="${esc(src)}" alt="Project gallery image">`;
        $("#theater-dialog .visual-caption").textContent=["Assembly","PCB top","PCB bottom","Wiring","CAD","Test capture"][+b.dataset.gallery]||"Gallery";
        visual.scrollIntoView({block:"center"})}
    }
    if(b.hasAttribute("data-demo-play"))toggleDemo(b);
  });
  addEventListener("popstate",syncRoute);addEventListener("hashchange",syncRoute);
  syncRoute();
}
