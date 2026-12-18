import {$,$$,read,save} from "./ui.js";
const reduced=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")||{matches:true};
const closing=new WeakMap();
export function closeDialog(dialog){
  if(!dialog?.open)return Promise.resolve();
  if(closing.has(dialog))return closing.get(dialog);
  const task=new Promise(resolve=>{
    const finish=()=>{dialog.close();dialog.classList.remove("is-closing");closing.delete(dialog);resolve()};
    if(reduced.matches||document.body.classList.contains("motion-paused")){finish();return}
    dialog.classList.add("is-closing");setTimeout(finish,210);
  });
  if(dialog.open)closing.set(dialog,task);
  return task;
}
export async function copyText(value,notify){
  try{
    if(!navigator.clipboard?.writeText)throw Error("Clipboard unavailable");
    await navigator.clipboard.writeText(value);notify("Copied to clipboard");return true;
  }catch{
    const previous=document.activeElement;
    const field=document.createElement("textarea");field.value=value;field.className="clipboard-fallback";
    // Keep the temporary field inside the active dialog so its focus trap remains intact.
    (document.querySelector("dialog[open]")||document.body).append(field);
    field.select();let ok=false;
    try{ok=document.execCommand("copy")}catch{}
    field.remove();previous?.focus({preventScroll:true});notify(ok?"Copied to clipboard":"Copy unavailable in this browser");return ok;
  }
}
export function savedBuilds(){
  try{const a=JSON.parse(read("saved-builds","[]"));return Array.isArray(a)?a:[]}catch{return []}
}
export function isSaved(id){return savedBuilds().includes(id)}
export function syncBookmarks(){
  const saved=savedBuilds();
  $$("[data-bookmark]").forEach(b=>{
    const active=saved.includes(b.dataset.bookmark);
    b.setAttribute("aria-pressed",String(active));b.textContent=active?"★ Saved":"☆ Save build";
  });
}
export function initWorkshop(notify){
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-copy-text],[data-copy-target],[data-bookmark],[data-close]");
    if(!b)return;
    if(b.dataset.copyText!==undefined)copyText(b.dataset.copyText,notify);
    if(b.dataset.copyTarget){const el=document.getElementById(b.dataset.copyTarget);if(el)copyText(el.textContent,notify)}
    if(b.dataset.bookmark){
      const id=b.dataset.bookmark,old=savedBuilds(),active=old.includes(id);
      save("saved-builds",JSON.stringify(active?old.filter(x=>x!==id):[...old,id]));
      syncBookmarks();document.dispatchEvent(new Event("portfolio:bookmarks"));
      document.dispatchEvent(new Event("portfolio:saved"));
    }
    if(b.dataset.close)closeDialog(document.getElementById(b.dataset.close));
  });
  $$("dialog:not(.theater-dialog)").forEach(d=>{
    d.addEventListener("cancel",e=>{e.preventDefault();closeDialog(d)});
    d.addEventListener("click",e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog(d);
    });
  });
  document.addEventListener("input",e=>{
    if(e.target.matches("[data-compare]"))e.target.closest(".revision-compare").style.setProperty("--split",e.target.value+"%");
  });
  const fine=matchMedia("(hover: hover) and (pointer: fine)");
  let frame=0,last=null;
  document.addEventListener("pointermove",e=>{
    if(!fine.matches||reduced.matches)return;
    const card=e.target.closest(".project-card,.snippet-card,.download-card,.quick-card,.info-panel,.spotlight-grid a");
    if(!card)return;
    last={card,x:e.clientX,y:e.clientY};
    if(!frame)frame=requestAnimationFrame(()=>{
      frame=0;if(!last)return;
      const {card,x,y}=last,r=card.getBoundingClientRect();
      card.style.setProperty("--mx",(x-r.left)+"px");card.style.setProperty("--my",(y-r.top)+"px");last=null;
    });
  },{passive:true});
}
