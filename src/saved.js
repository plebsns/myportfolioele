import {read,save,escape as esc} from "./ui.js";
import {savedBuilds} from "./workshop.js";
export function savedItems(){
  try {const x=JSON.parse(read("saved-items","[]"));return Array.isArray(x)?x:[]}catch{return []}
}
export function saveButton(kind,id){
  const key=kind+":"+id,active=savedItems().includes(key);
  return `<button class="bookmark-button" data-save-item="${esc(key)}" aria-pressed="${active}">${active?"★ Saved":"☆ Save"}</button>`;
}
export function initSaved(){
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-save-item]");if(!b)return;
    const key=b.dataset.saveItem,old=savedItems(),active=old.includes(key);
    save("saved-items",JSON.stringify(active?old.filter(x=>x!==key):[...old,key]));
    document.querySelectorAll("[data-save-item]").forEach(el=>{
      if(el.dataset.saveItem!==key)return;
      el.textContent=active?"☆ Save":"★ Saved";el.setAttribute("aria-pressed",String(!active));
    });
    document.dispatchEvent(new Event("portfolio:saved"));
  });
}
