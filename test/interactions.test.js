import test from "node:test";
import assert from "node:assert/strict";

// Lightweight DOM doubles exercise the render and event paths without a browser dependency.
test("page renders and handles core controls", async () => {
  const elements=new Map(), listeners=new Map(), storage=new Map();
  class Element {
    constructor() { this.dataset={}; this.attrs={}; this.handlers={}; this.value=""; this.open=false;
      this.style={setProperty(){}};
      this.classList={add(){},remove(){},toggle(){},contains(){return false}}; }
    addEventListener(k,f) { this.handlers[k]=f; }
    setAttribute(k,v) { this.attrs[k]=v; }
    getAttribute(k) { return this.attrs[k]; }
    querySelector() { return new Element(); }
    querySelectorAll() { return []; }
    getBoundingClientRect() { return {top:1000,bottom:1064,height:64,left:0,right:100}; }
    showModal() { this.open=true; }
    close() { this.open=false; }
    focus() {}
  }
  const get=s=>{ if(!elements.has(s)) elements.set(s,new Element()); return elements.get(s); };
  globalThis.document={title:"Portfolio",documentElement:{dataset:{theme:"dark"},style:{setProperty(){}},scrollHeight:3000},body:new Element(),querySelector:get,querySelectorAll:()=>[],
    createTreeWalker:()=>({nextNode:()=>false}),addEventListener:(k,f)=>listeners.set(k,[...(listeners.get(k)||[]),f])};
  globalThis.window={scrollY:0,innerHeight:800,scrollTo(){}};
  globalThis.innerHeight=800;
  globalThis.location={hash:"",pathname:"/",search:""};
  globalThis.history={state:null,pushState(s,_,h){this.state=s;location.hash=h},replaceState(s,_,h){this.state=s;location.hash=h},back(){}};
  globalThis.NodeFilter={SHOW_TEXT:4};
  globalThis.MutationObserver=class { observe(){} };
  globalThis.addEventListener=()=>{};
  globalThis.dispatchEvent=()=>true;
  globalThis.FormData=class {get(k){return {supply:5,forward:2,current:10}[k]}};
  globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
  await import("../src/app.js");
  assert.match(get("#project-results").innerHTML,/Autonomous 4WD Mobile Robot/);
  get("#project-search").handlers.input({target:{value:"INA219"}});
  assert.match(get("#project-results").innerHTML,/Dual-Channel Motor Driver/);
  assert.doesNotMatch(get("#project-results").innerHTML,/Autonomous 4WD/);
  get("#table-view").handlers.click();
  assert.match(get("#project-results").innerHTML,/<table>/);
  get("#theme-toggle").handlers.click();
  assert.equal(document.documentElement.dataset.theme,"light");
  const button={dataset:{open:"PRJ-001"},hasAttribute:()=>false};
  const event={target:{closest:s=>s==="button,a"?button:null}};
  for(const listener of listeners.get("click"))listener(event);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(location.hash,"#project/prj-001");
  assert.equal(get("#theater-dialog").open,true);
  assert.match(get("#theater-content").innerHTML,/Root cause/);
  assert.match(get("#theater-content").innerHTML,/Carrier PCB/);
});
