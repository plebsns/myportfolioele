import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {files,projectFiles,activityDays,news,references,walkthroughs} from "../src/workshop-resources.js";
import {projects} from "../src/data.js";

test("shop is outside the portfolio and the landing sections are ordered",async()=>{
  const html=await readFile(new URL("../index.html",import.meta.url),"utf8");
  const main=html.split('<main id="main">')[1].split("</main>")[0];
  assert.doesNotMatch(main,/id="shop"|id="shop-list"/);
  const order=["interactive-lab","projects","news","tutorials","downloads","references","lab","workbench","faq","contact"];
  let last=-1;
  for(const id of order){const at=main.indexOf('id="'+id+'"');assert.ok(at>last,id);last=at}
  assert.match(html,/id="shop-dialog"/);
  assert.match(html,/href="#view\/shop"/);
});
test("all releases and firmware sources exist and contain data",async()=>{
  for(const f of files){
    const bytes=await readFile(new URL("../"+f.path,import.meta.url));assert.ok(bytes.length>20,f.path);
  }
  for(const p of projects)for(const [,path] of projectFiles[p.id]){
    const source=await readFile(new URL("../"+path,import.meta.url),"utf8");
    assert.ok(source.length>50,path);
  }
  const stl=await readFile(new URL("../assets/files/mount.stl",import.meta.url),"utf8");
  assert.ok((stl.match(/endfacet/g)||[]).length>20);
  assert.match(stl,/^solid mount/);
  assert.ok(news.length>=4 && references.length>=4);
});
test("activity calendar covers 26 weeks with valid dated levels",()=>{
  const days=activityDays(new Date("2026-12-18T12:00:00Z"));
  assert.equal(days.length,182);
  assert.equal(days.at(-1).date,"2026-12-18");
  assert.ok(days.every(d=>d.level>=0&&d.level<=3));
});
test("chaptered walkthroughs are playable MP4 containers",async()=>{
  for(const video of Object.values(walkthroughs)){
    const bytes=await readFile(new URL("../"+video.path,import.meta.url));
    assert.equal(bytes.subarray(4,8).toString(),"ftyp");
    assert.ok(bytes.includes(Buffer.from("avc1")) && bytes.includes(Buffer.from("moov")));
    assert.ok(video.chapters.every(([time])=>time>=0&&time<video.duration));
  }
});
