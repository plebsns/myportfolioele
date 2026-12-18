import {state,persist} from "./platform-store.js";
import {$,escape as esc} from "./ui.js";
import {closeDialog} from "./workshop.js";
import {initAdmin} from "./admin.js";
import {initDocuments} from "./documents.js";
import {illustration} from "./art.js";
import {saveButton} from "./saved.js";
import {walkthroughs} from "./workshop-resources.js";
const money=n=>"€"+(n/100).toFixed(2);
const categories=["All","Tutorial","Article","Lab Note","Video Guide"];
const shopCategories=["All","PCBs & Kits","3D Printed Parts","Enclosures","Digital Files / STL"];
let category="All",shopCategory="All",difficulty="All",duration="All",shopQuery="",notify=()=>{},promo=false,checkout=false;
const filters=(list,selected,attr)=>list.map(v=>`<button class="filter-pill ${v===selected?"selected":""}" ${attr}="${esc(v)}" aria-pressed="${v===selected}">${esc(v)}</button>`).join("");
export function renderPlatform(){
  $("#video-list").innerHTML=state.projects.filter(p=>walkthroughs[p.id]||p.video).map(p=>`<article class="platform-card video-card"><div class="video-thumb">${illustration(p.art)}<span>▷ 00:${String(walkthroughs[p.id]?.duration||24).padStart(2,"0")}</span></div><h3>${esc(p.title)}</h3><p>Illustrated video · four system chapters.</p><a class="case-link" data-route href="#demo/${esc(p.id.toLowerCase())}">Open theater →</a></article>`).join("")||"<p>No walkthroughs published.</p>";
  $("#tutorial-filters").innerHTML=filters(categories,category,"data-tutorial-filter");
  const entries=state.tutorials.filter(t=>{
    const mins=parseInt(t.time,10)||0,band=mins<=15?"short":mins<=60?"medium":"long";
    return t.published&&(category==="All"||t.category===category)&&(difficulty==="All"||t.difficulty===difficulty)&&(duration==="All"||duration===band);
  });
  $("#tutorial-list").innerHTML=entries.map(t=>`<article class="platform-card"><div class="platform-card-top"><span class="chip">${esc(t.category)}</span><span class="micro">${esc(t.time)}</span></div><h3>${esc(t.title)}</h3><span class="chip">${esc(t.difficulty)}</span><p>${esc(t.summary)}</p><a class="case-link" data-route href="#tutorial/${esc(t.id)}">Read entry →</a> ${saveButton("tutorial",t.id)}</article>`).join("")||"<p>No published entries match these filters.</p>";
  $("#shop-filters").innerHTML=filters(shopCategories,shopCategory,"data-shop-filter");
  $("#shop-list").innerHTML=state.products.filter(p=>(shopCategory==="All"||p.category===shopCategory)&&[p.name,p.sku,p.description,p.category].join(" ").toLowerCase().includes(shopQuery)).map(p=>{
    const stock=p.digital?"Digital":p.stock===0?"Sold out":p.stock<=5?"Low stock":"In stock";
    return `<article class="platform-card shop-card"><div class="shop-art art-${esc(p.art)}"><span>${esc(p.art==="pcb"?"PCB":p.art==="dryer"?"THERMAL":p.art==="gripper"?"CAD":"BENCH")}</span><svg viewBox="0 0 160 76" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="28" y="12" width="104" height="52" rx="8"/><path d="M37 24h24l10 10h22l12-12h18M37 51h24l12-11h22l12 12h16"/><rect x="69" y="27" width="23" height="21" rx="3"/><circle cx="39" cy="21" r="3"/><circle cx="121" cy="55" r="3"/></g></svg></div>
      <div class="platform-card-top"><span class="chip ${p.digital||p.stock?"":"muted-chip"}">${stock}</span><span class="micro">${esc(p.sku)}</span></div><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><label class="variant-label">Variant<select data-variant="${esc(p.sku)}">${p.variants.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join("")}</select></label>
      <div class="shop-bottom"><strong data-product-price="${esc(p.sku)}">${money(priceFor(p,p.variants[0]))}</strong><button class="button primary small-button" data-add="${esc(p.sku)}" ${!p.digital&&!p.stock?"disabled":""}>Add to cart</button></div>
      <div><a class="case-link" href="#view/product/${esc(p.sku.toLowerCase())}">Product details →</a> ${saveButton("product",p.sku)}</div></article>`;
  }).join("")||"<p>No products in this category.</p>";
  $("#availability-badge").textContent=state.settings.availability;
  $("#announcement-open").textContent=state.settings.announcement;
  $("#announcement").hidden=!state.settings.announcementOn||localStorageSafe("announcement-dismissed")==="true";
  updateBadge();
}
function localStorageSafe(k){try{return localStorage.getItem(k)}catch{return null}}
function updateBadge(){
  const n=state.cart.reduce((a,i)=>a+i.qty,0);
  $("#cart-count").textContent=String(n);$("#open-cart").setAttribute("aria-label",`Cart, ${n} items`);
}
function priceFor(p,v){return Number.isInteger(p.variantPrices?.[v])?p.variantPrices[v]:p.price}
function totals(){
  const items=state.cart.flatMap(i=>{const p=state.products.find(p=>p.sku===i.sku);return p?[{...i,name:p.name,price:priceFor(p,i.variant),digital:p.digital}]:[]});
  const subtotal=items.reduce((a,i)=>a+i.price*i.qty,0),discount=promo?Math.round(subtotal*.1):0,shipping=items.some(i=>!i.digital)?490:0;
  return {items,subtotal,discount,shipping,total:subtotal-discount+shipping};
}
function renderCart(){
  const c=totals(),root=$("#cart-content");
  if(checkout){
    root.innerHTML=`<h2>Review demo order</h2><p>No payment is collected and no items will be shipped.</p>${summary(c)}<button class="button primary" data-cart-action="place">Confirm demo order</button> <button class="button secondary" data-cart-action="return">Back to cart</button>`;return;
  }
  root.innerHTML=c.items.length?`<div class="cart-items">${c.items.map(i=>`<article class="cart-item"><h3>${esc(i.name)}</h3><p>${esc(i.variant)} · ${money(i.price)}</p><div class="quantity"><button aria-label="Decrease quantity" data-cart-action="minus" data-sku="${esc(i.sku)}" data-v="${esc(i.variant)}">−</button><span>${i.qty}</span><button aria-label="Increase quantity" data-cart-action="plus" data-sku="${esc(i.sku)}" data-v="${esc(i.variant)}">+</button><button data-cart-action="remove" data-sku="${esc(i.sku)}" data-v="${esc(i.variant)}">Remove</button></div></article>`).join("")}</div>
    <form id="promo-form" class="platform-form"><label>Promo code<input name="code" placeholder="LAB10" required></label><button class="button secondary">Apply</button></form>${summary(c)}<button class="button primary" data-cart-action="checkout">Review demo order →</button>`
    :`<h2>Your cart is empty</h2><p>Explore the maker shop to add a board, mount or digital file.</p><button class="button secondary" data-close="cart-dialog">Continue browsing</button>`;
}
function summary(c){return `<div class="cart-summary"><p>Subtotal <b>${money(c.subtotal)}</b></p><p>Discount <b>−${money(c.discount)}</b></p><p>Shipping estimate <b>${money(c.shipping)}</b></p><p>Total <b>${money(c.total)}</b></p></div>`}
export function saveContact(fields){
  state.messages.unshift({name:String(fields.get("name")),email:String(fields.get("email")),topic:String(fields.get("topic")),subject:String(fields.get("subject")||"General inquiry"),message:String(fields.get("message")),date:new Date().toISOString().slice(0,10)});persist();
}
export function initPlatform(toast,refreshContent=()=>{}){
  notify=toast;renderPlatform();
  initDocuments(toast);
  initAdmin(toast,()=>{renderPlatform();refreshContent()});
  $("#shop-search").addEventListener("input",e=>{shopQuery=e.target.value.toLowerCase().trim();renderPlatform()});
  $("#difficulty-filter").addEventListener("change",e=>{difficulty=e.target.value;renderPlatform()});
  $("#time-filter").addEventListener("change",e=>{duration=e.target.value;renderPlatform()});
  $("#open-cart").addEventListener("click",()=>{checkout=false;renderCart();$("#cart-dialog").showModal()});
  document.addEventListener("change",e=>{
    const sku=e.target.dataset.variant;if(!sku)return;
    const p=state.products.find(x=>x.sku===sku),out=[...document.querySelectorAll("[data-product-price]")].find(x=>x.dataset.productPrice===sku);
    if(p&&out)out.textContent=money(priceFor(p,e.target.value));
  });
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-tutorial-filter],[data-shop-filter],[data-add],[data-cart-action]");if(!b)return;
    const d=b.dataset;
    if(d.tutorialFilter!==undefined){category=d.tutorialFilter;renderPlatform();return}
    if(d.shopFilter!==undefined){shopCategory=d.shopFilter;renderPlatform();return}
    if(d.add){
      const p=state.products.find(p=>p.sku===d.add),v=[...document.querySelectorAll("[data-variant]")].find(s=>s.dataset.variant===d.add)?.value;
      if(!p||!v)return;
      const count=state.cart.filter(i=>i.sku===p.sku).reduce((a,i)=>a+i.qty,0);
      if(!p.digital&&count>=p.stock){toast("Available stock already in cart");return}
      const item=state.cart.find(i=>i.sku===p.sku&&i.variant===v);
      if(item)item.qty++;else state.cart.push({sku:p.sku,variant:v,qty:1});
      persist();updateBadge();toast("Added to cart");return;
    }
    const a=d.cartAction,item=state.cart.find(i=>i.sku===d.sku&&i.variant===d.v);
    if(a==="checkout"){checkout=true;renderCart();return}
    if(a==="return"){checkout=false;renderCart();return}
    if(a==="place"){
      const c=totals();if(!c.items.length)return;
      if(c.items.some(i=>!i.digital&&state.cart.filter(x=>x.sku===i.sku).reduce((a,x)=>a+x.qty,0)>(state.products.find(p=>p.sku===i.sku)?.stock||0))){checkout=false;renderCart();toast("Stock changed. Review your cart.");return}
      const id="LAB-"+Date.now().toString(36).toUpperCase();
      state.orders.unshift({id,date:new Date().toISOString().slice(0,10),items:c.items,total:c.total});
      c.items.filter(i=>!i.digital).forEach(i=>{state.products.find(p=>p.sku===i.sku).stock-=i.qty});
      state.cart=[];promo=false;checkout=false;persist();renderPlatform();
      $("#cart-content").innerHTML=`<h2>Demo order confirmed</h2><p>Order ${esc(id)} is saved locally in the demo dashboard. No payment or shipment was created.</p><button class="button primary" data-close="cart-dialog">Done</button>`;
      toast("Demo order confirmed");return;
    }
    if(!item)return;
    if(a==="remove"||a==="minus"&&item.qty===1)state.cart=state.cart.filter(i=>i!==item);
    else if(a==="minus")item.qty--;
    else if(a==="plus"){
      const p=state.products.find(p=>p.sku===item.sku),n=state.cart.filter(i=>i.sku===item.sku).reduce((a,i)=>a+i.qty,0);
      if(!p||!p.digital&&n>=p.stock){toast("Stock limit reached");return}item.qty++;
    }
    persist();updateBadge();renderCart();
  });
  document.addEventListener("submit",e=>{
    if(e.target.id!=="promo-form")return;e.preventDefault();
    promo=String(new FormData(e.target).get("code")).trim().toUpperCase()==="LAB10";
    toast(promo?"10% discount applied":"Promo code not recognized");renderCart();
  });
}
