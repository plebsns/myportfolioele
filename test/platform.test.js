import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {tutorials,products} from "../src/platform-data.js";
import {projects} from "../src/data.js";
import {parseRoute} from "../src/routes.js";
import {entryView} from "../src/entry-view.js";

test("workshop entries and shop inventory are complete and linked",()=>{
  assert.ok(tutorials.length>=6 && products.length>=6 && projects.length>=6);
  for(const entry of tutorials){
    assert.ok(projects.some(p=>p.id===entry.project));
    assert.ok(entry.parts.length && entry.steps.length>=3 && entry.pitfalls);
    assert.equal(parseRoute("#tutorial/"+entry.id).kind,"tutorial");
    assert.match(entryView(entry),/Common pitfalls/);
  }
  for(const p of products){
    assert.ok(p.sku && p.description && p.variants.length);
    assert.ok(Number.isInteger(p.price) && p.price>0 && Number.isInteger(p.stock));
  }
});

test("document sources match real downloadable PDF and CAD assets",async()=>{
  const asset=name=>readFile(new URL("../assets/files/"+name,import.meta.url));
  const docs=JSON.parse(await asset("documents.json"));
  assert.equal(docs.pinout.length,2);
  for(const name of ["sample-cv.pdf","pinout-guide.pdf"]){
    const pdf=await asset(name);assert.equal(pdf.subarray(0,5).toString(),"%PDF-");
    assert.match(pdf.toString(),/startxref/);
  }
  assert.match((await asset("mount.stl")).toString(),/^solid mount/);
  assert.match((await asset("mount.step")).toString(),/SHAPE_DEFINITION_REPRESENTATION/);
  assert.equal((await asset("pcb-review.zip")).subarray(0,2).toString(),"PK");
});

test("demo edits persist locally and reset to independent seeds",async()=>{
  const storage=new Map();
  globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  const {state,persist,reset}=await import("../src/platform-store.js");
  const originalMessages=state.messages.length;
  state.products[0].stock=1;state.messages.push({name:"Bench visitor",message:"Test"});
  persist();assert.equal(storage.size,1);
  reset();assert.equal(state.products[0].stock,products[0].stock);
  assert.equal(state.messages.length,originalMessages);assert.equal(state.projects,projects);
});
