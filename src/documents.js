import {$,escape as esc} from "./ui.js";
const keys={cv:["Engineering CV","assets/files/sample-cv.pdf"],pinout:["Firmware & pinout guide","assets/files/pinout-guide.pdf"]};
let docs=null,current=null,page=0,zoom=100;
function render(){
  const pages=docs[current],p=pages[page];
  $("#document-title").textContent=keys[current][0];
  $("#document-page").innerHTML=`<article class="document-paper" style="--doc-zoom:${zoom/100}"><div class="document-brand">plebsns // LAB</div><h2>${esc(p.title)}</h2><p>${esc(p.subtitle)}</p>${p.lines.map(l=>l?`<div class="document-line">${esc(l)}</div>`:"<br>").join("")}</article>`;
  $("#document-page-count").textContent=`${page+1} / ${pages.length}`;
  $("#document-zoom").textContent=zoom+"%";
  $("#doc-prev").disabled=page===0;$("#doc-next").disabled=page===pages.length-1;
  $("#doc-out").disabled=zoom<=75;$("#doc-in").disabled=zoom>=150;
  $("#doc-download").href=keys[current][1];
}
export async function previewDocument(key,notify){
  if(!keys[key])return;
  try{
    if(!docs){const r=await fetch("assets/files/documents.json");if(!r.ok)throw Error();docs=await r.json()}
    current=key;page=0;zoom=100;render();$("#document-dialog").showModal();
  }catch{
    $("#document-title").textContent=keys[key][0];
    $("#document-page").innerHTML="<p>Preview unavailable. Download the PDF to read it locally.</p>";
    $("#document-page-count").textContent="PDF";$("#document-zoom").textContent="—";
    $("#doc-download").href=keys[key][1];
    for(const id of ["#doc-prev","#doc-next","#doc-in","#doc-out"])$(id).disabled=true;
    $("#document-dialog").showModal();
  }
}
export function initDocuments(notify){
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-preview],#doc-prev,#doc-next,#doc-in,#doc-out");
    if(!b)return;
    if(b.dataset.preview){previewDocument(b.dataset.preview,notify);return}
    if(!current)return;
    if(b.id==="doc-prev")page=Math.max(0,page-1);
    if(b.id==="doc-next")page=Math.min(docs[current].length-1,page+1);
    if(b.id==="doc-in")zoom=Math.min(150,zoom+25);
    if(b.id==="doc-out")zoom=Math.max(75,zoom-25);
    render();
  });
}
