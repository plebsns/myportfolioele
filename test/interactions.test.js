import test from "node:test";
import assert from "node:assert/strict";

// Lightweight DOM doubles exercise the render and event paths without a browser dependency.
test("page renders and handles core controls", async () => {
  const elements=new Map(), listeners=new Map(), storage=new Map();
  class Element {
    constructor() { this.dataset={}; this.attrs={}; this.handlers={}; this.value=""; this.open=false;
      this.classList={add(){},remove(){},toggle(){}}; }
    addEventListener(k,f) { this.handlers[k]=f; }
    setAttribute(k,v) { this.attrs[k]=v; }
    getAttribute(k) { return this.attrs[k]; }
    querySelector() { return new Element(); }
    querySelectorAll() { return []; }
    showModal() { this.open=true; }
    close() { this.open=false; }
    focus() {}
  }
  const get=s=>{ if(!elements.has(s)) elements.set(s,new Element()); return elements.get(s); };
  globalThis.document={documentElement:{dataset:{theme:"dark"}},body:new Element(),querySelector:get,querySelectorAll:()=>[],
    createTreeWalker:()=>({nextNode:()=>false}),addEventListener:(k,f)=>listeners.set(k,f)};
  globalThis.window={};
  globalThis.NodeFilter={SHOW_TEXT:4};
  globalThis.MutationObserver=class { observe(){} };
  globalThis.addEventListener=()=>{};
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
  assert.equal(document.documentElement.dataset.theme,"dark");
  listeners.get("click")({target:{closest:()=>({dataset:{open:"PRJ-001"},hasAttribute:()=>false})}});
  assert.equal(get("#case-dialog").open,true);
  assert.match(get("#case-content").innerHTML,/Root cause/);
  assert.match(get("#case-content").innerHTML,/Carrier PCB/);
});
