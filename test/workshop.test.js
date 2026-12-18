import test from "node:test";
import assert from "node:assert/strict";

globalThis.matchMedia=()=>({matches:true});
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
const {savedBuilds,isSaved,closeDialog,copyText}=await import("../src/workshop.js");

test("saved build lookup tolerates missing or invalid local data",()=>{
  assert.deepEqual(savedBuilds(),[]);
  storage.set("saved-builds","invalid");assert.deepEqual(savedBuilds(),[]);
  storage.set("saved-builds",'["PRJ-001"]');assert.equal(isSaved("PRJ-001"),true);
  assert.equal(isSaved("PRJ-002"),false);
});
test("reduced motion closes dialogs without waiting",async()=>{
  let closed=false;
  const dialog={open:true,classList:{remove(){}},close(){this.open=false;closed=true}};
  await closeDialog(dialog);assert.equal(closed,true);
});
test("clipboard copies and reports success",async()=>{
  let copied="",message="";
  Object.defineProperty(globalThis,"navigator",{configurable:true,value:{clipboard:{writeText:async v=>{copied=v}}}});
  assert.equal(await copyText("3.3V",v=>{message=v}),true);
  assert.equal(copied,"3.3V");assert.match(message,/Copied/);
});
