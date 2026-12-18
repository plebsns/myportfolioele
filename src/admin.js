import {state,persist,reset} from "./platform-store.js";
import {$,escape as esc} from "./ui.js";
import {closeDialog} from "./workshop.js";
const tabs=[["overview","Overview"],["content","Projects & tutorials"],["shop","Shop inventory"],["activity","Orders & messages"],["settings","Site settings"]];
let tab="overview",editing=null,confirmation=null,notify,refresh;
const button=(label,action,id="")=>`<button class="button secondary small-button" data-admin-action="${action}" data-id="${esc(id)}">${label}</button>`;
const rows=(heads,body)=>`<div class="table-wrap"><table class="admin-table"><thead><tr>${heads.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${body||`<tr><td colspan="${heads.length}">No records yet. Demo submissions appear here.</td></tr>`}</tbody></table></div>`;
const field=(label,name,value,type="text")=>`<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" required></label>`;
function render(){
  $("#admin-nav").innerHTML=tabs.map(([id,label])=>`<button class="admin-tab ${tab===id?"active":""}" data-admin-tab="${id}" aria-pressed="${tab===id}">${label}</button>`).join("");
  const main=$("#admin-main");
  if(editing){renderEditor(main);return}
  if(tab==="overview"){
    const metrics=[["Projects",state.projects.length],["Published entries",state.tutorials.filter(x=>x.published).length],["Shop products",state.products.length],["Demo orders",state.orders.length],["Low stock",state.products.filter(p=>!p.digital&&p.stock<=5).length]];
    main.innerHTML=`<h2>Workshop overview</h2><p>Changes are stored in this browser only. This dashboard has no authentication or server connection.</p><div class="admin-kpis">${metrics.map(([l,n])=>`<article><strong>${n}</strong><span>${l}</span></article>`).join("")}</div>`;
  }else if(tab==="content"){
    const content=[...state.projects.map(p=>({id:p.id,title:p.title,kind:"project",on:p.status!=="WIP"})),...state.tutorials.map(p=>({id:p.id,title:p.title,kind:"tutorial",on:p.published}))];
    main.innerHTML=`<h2>Projects & tutorials</h2><div class="admin-actions">${button("+ New project","new-project")}${button("+ New entry","new-tutorial")}</div>`+
      rows(["Item","Type","State","Actions"],content.map(p=>`<tr><td>${esc(p.title)}</td><td>${p.kind}</td><td>${p.on?"Published":"WIP"}</td><td class="admin-actions">${button("Edit","edit-"+p.kind,p.id)}${button("Toggle","toggle-"+p.kind,p.id)}${deleteButton(p.kind,p.id)}</td></tr>`).join(""));
  }else if(tab==="shop"){
    main.innerHTML=`<h2>Shop inventory</h2>${button("+ New product","new-product")}`+
      rows(["Product","Price","Stock","Actions"],state.products.map(p=>`<tr><td>${esc(p.name)}<br><small>${esc(p.sku)}</small></td><td>€${(p.price/100).toFixed(2)}</td><td>${p.digital?"Digital":p.stock? p.stock:"Sold out"}</td><td class="admin-actions">${button("Edit","edit-product",p.sku)}${deleteButton("product",p.sku)}</td></tr>`).join(""));
  }else if(tab==="activity"){
    main.innerHTML=`<h2>Demo orders</h2>${rows(["Order","Date","Items","Total"],state.orders.map(o=>`<tr><td>${esc(o.id)}</td><td>${esc(o.date)}</td><td>${esc(o.items.map(i=>i.name+" × "+i.qty).join(", "))}</td><td>€${(o.total/100).toFixed(2)}</td></tr>`).join(""))}<h2>Contact messages</h2>`+
      rows(["Sender","Topic","Message"],state.messages.map(m=>`<tr><td>${esc(m.name)}<br>${esc(m.email)}</td><td>${esc(m.topic)}<br>${esc(m.subject||"General inquiry")}</td><td>${esc(m.message)}<br><small>${esc(m.date)}</small></td></tr>`).join(""));
  }else{
    const s=state.settings;
    main.innerHTML=`<h2>Site settings</h2><form id="settings-form" class="platform-form">${field("Announcement text","announcement",s.announcement)}${field("Availability badge","availability",s.availability)}<label class="check-label"><input type="checkbox" name="announcementOn" ${s.announcementOn?"checked":""}> Show announcement</label><button class="button primary">Save settings</button></form><hr>${button(confirmation==="reset"?"Confirm reset":"Reset demo data",confirmation==="reset"?"confirm-reset":"reset")}<p>Reset removes local edits, orders, messages and cart items.</p>`;
  }
}
function deleteButton(kind,id){
  const key=kind+":"+id;
  return button(confirmation===key?"Confirm delete":"Delete",confirmation===key?"confirm-delete":"delete-"+kind,id);
}
function renderEditor(main){
  const {kind,id}=editing;
  const list=kind==="project"?state.projects:kind==="tutorial"?state.tutorials:state.products;
  const item=list.find(x=>(x.id||x.sku)===id);
  const p=item||{};
  const basic=kind==="product"
    ?field("Product name","name",p.name||"New sensor carrier")+field("SKU","sku",p.sku||"LAB-NEW-01")+field("Price in EUR cents","price",p.price??990,"number")+field("Stock count","stock",p.stock??10,"number")+field("Category","category",p.category||"PCBs & Kits")
    :field("Title","title",p.title||"New bench study")+field("ID","id",p.id||(kind==="project"?"PRJ-"+String(state.projects.length+1).padStart(3,"0"):"new-bench-note"));
  const data=item|| (kind==="project"?{id:"",title:"",summary:"A low-voltage bench prototype.",domains:["PCB & Electronics"],tags:["KiCad"],rev:"1.0",status:"WIP",year:2026,complexity:1,art:"pcb",problem:"Define the design problem.",constraints:"Document voltage, space and cost limits.",solution:"Describe the proposed architecture.",specs:[["Supply","5V"]],hardware:"Record power and protection decisions.",firmware:"Document the control state machine.",mechanical:"Measure mounting clearances.",bom:[["Controller","Module","Module","Control","1"]],blocks:[["Power","Bench supply"],["Controller","Control logic"]],revisions:[["0.1","Prototype","Not yet tested","Pending measurement","Run staged bring-up"]]}:kind==="tutorial"?{id:"",title:"",category:"Tutorial",difficulty:"Beginner",time:"30 min",published:true,project:state.projects[0]?.id||"",summary:"Describe the bench procedure.",parts:["DMM"],notes:"Check the pinout before powering.",steps:[["Inspect","Check the unpowered assembly.",""]],pitfalls:"Verify polarity."}:{sku:"",name:"",category:"PCBs & Kits",price:990,stock:10,art:"pcb",description:"Low-voltage bench accessory.",variants:["Standard"],variantPrices:{}});
  main.innerHTML=`<h2>${item?"Edit":"New"} ${kind}</h2><form id="admin-editor" class="platform-form">${basic}<label>Full record (JSON)<textarea name="record" rows="15" spellcheck="false">${esc(JSON.stringify(data,null,2))}</textarea></label><p>Update technical fields in the record. The fields above take precedence for title, ID, price and stock.</p><div class="admin-actions"><button class="button primary">Save record</button>${button("Cancel","cancel")}</div><p class="field-error" id="editor-error" role="alert"></p></form>`;
}
export function initAdmin(toast,update){
  notify=toast;refresh=update;
  document.addEventListener("portfolio:admin-open",()=>{tab="overview";editing=null;confirmation=null;render()});
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-admin-tab],[data-admin-action]");if(!b)return;
    if(b.dataset.adminTab){tab=b.dataset.adminTab;editing=null;confirmation=null;render();return}
    const a=b.dataset.adminAction,id=b.dataset.id;
    if(a==="cancel"){editing=null;render();return}
    if(a==="reset"){confirmation="reset";render();return}
    if(a==="confirm-reset"){reset();confirmation=null;refresh();render();notify("Demo data reset");return}
    const [verb,kind]=a.split("-");
    if(verb==="new"||verb==="edit"){editing={kind,id};render();return}
    if(verb==="delete"){confirmation=kind+":"+id;render();return}
    if(a==="confirm-delete")return;
    if(a==="confirm")return;
    if(verb==="confirm"&&kind==="delete")return;
    // Confirmation buttons encode the record kind through the pending confirmation.
  });
  document.addEventListener("click",e=>{
    const b=e.target.closest('[data-admin-action="confirm-delete"]');if(!b)return;
    const [kind,id]=(confirmation||"").split(":");
    const list=kind==="project"?state.projects:kind==="tutorial"?state.tutorials:state.products;
    const index=list.findIndex(x=>(x.id||x.sku)===id);if(index>=0)list.splice(index,1);
    confirmation=null;persist();refresh();render();notify("Record deleted");
  });
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-admin-action]");if(!b)return;
    const [verb,kind]=b.dataset.adminAction.split("-");if(verb!=="toggle")return;
    const p=(kind==="project"?state.projects:state.tutorials).find(x=>x.id===b.dataset.id);if(!p)return;
    if(kind==="project")p.status=p.status==="WIP"?"VERIFIED":"WIP";else p.published=!p.published;
    persist();refresh();render();notify("Publication state updated");
  });
  document.addEventListener("submit",e=>{
    if(e.target.id==="settings-form"){
      e.preventDefault();const f=new FormData(e.target);
      state.settings={announcement:String(f.get("announcement")),availability:String(f.get("availability")),announcementOn:f.has("announcementOn")};
      persist();refresh();notify("Settings saved");return;
    }
    if(e.target.id!=="admin-editor")return;
    e.preventDefault();const f=new FormData(e.target);
    try{
      const record=JSON.parse(String(f.get("record"))),kind=editing.kind;
      const list=kind==="project"?state.projects:kind==="tutorial"?state.tutorials:state.products;
      if(!record||typeof record!=="object"||Array.isArray(record))throw Error("Record must be an object.");
      for(const [k,v] of f.entries())if(k!=="record")record[k]=["price","stock"].includes(k)?Number(v):String(v);
      const id=record.id||record.sku;
      if(!id||!/^[-a-z0-9]+$/i.test(id))throw Error("Use a valid alphanumeric ID with hyphens.");
      if(list.some(x=>(x.id||x.sku)===id&&id!==editing.id))throw Error("This ID already exists.");
      if(kind==="project"&&(!Array.isArray(record.domains)||!Array.isArray(record.specs)||!Array.isArray(record.blocks)||!Array.isArray(record.bom)||!Array.isArray(record.revisions)||!Array.isArray(record.tags)))throw Error("Project arrays are required.");
      if(kind==="tutorial"&&(!Array.isArray(record.steps)||!Array.isArray(record.parts)))throw Error("Steps and parts must be arrays.");
      if(kind==="product"&&(!Array.isArray(record.variants)||!Number.isInteger(record.price)||record.price<0||!Number.isInteger(record.stock)||record.stock<0))throw Error("Check variants, price and stock.");
      const index=list.findIndex(x=>(x.id||x.sku)===editing.id);if(index<0)list.push(record);else list[index]=record;
      editing=null;persist();refresh();render();notify("Record saved");
    }catch(err){$("#editor-error").textContent=err.message}
  });
}
