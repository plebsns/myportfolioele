import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { projects, domains, stages, bench } from "../src/data.js";
import { illustration } from "../src/art.js";
import { dictionary } from "../src/i18n.js";
import {notes,sessions,downloads,views,quotes} from "../src/workspace-data.js";

test("sample projects have complete case studies", () => {
  assert.ok(projects.length >= 1);
  assert.equal(new Set(projects.map(p=>p.id)).size, projects.length);
  for (const p of projects) {
    assert.match(p.id, /^PRJ-\d{3}$/);
    for (const key of ["title","summary","problem","constraints","solution","hardware","firmware","mechanical"])
      assert.ok(p[key], p.id + " missing " + key);
    assert.ok(p.domains.every(d=>domains.includes(d)));
    assert.ok(p.tags.length > 0 && p.specs.length > 0 && p.bom.every(row=>row.length===5));
    assert.ok(p.revisions.length >= 2 && p.revisions.every(row=>row.length===5));
    assert.ok(p.blocks.length >= 3);
    assert.match(illustration(p.art), /<svg[\s\S]*<\/svg>/);
  }
});
test("workspace links and downloadable files resolve", async () => {
  for (const note of notes) assert.ok(projects.some(p=>p.id===note.project));
  for (const session of sessions) assert.ok(projects.some(p=>p.id===session[4]));
  for (const note of notes) assert.ok(views.some(v=>v[0]===note.view));
  assert.ok(quotes.length > 1);
  for (const [,,,,path] of downloads) {
    const bytes=await readFile(new URL("../"+path,import.meta.url));
    assert.ok(bytes.length>0,path);
    if(path.endsWith(".pdf")) assert.equal(bytes.subarray(0,4).toString(),"%PDF");
    if(path.endsWith(".zip")) assert.equal(bytes.subarray(0,2).toString(),"PK");
  }
});
test("workbench references and translations are consistent", () => {
  assert.equal(stages.length, 5);
  for (const item of bench) assert.ok(projects.some(p=>p.id===item[4]));
  assert.deepEqual(Object.keys(dictionary.en).sort(), Object.keys(dictionary.cs).sort());
  for (const lang of Object.values(dictionary)) {
    assert.equal(lang.stages.length, stages.length);
    assert.equal(lang.domains.length, domains.length);
  }
});
test("entry point references existing assets", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  for (const path of ["src/styles.css","src/app.js","assets/mark.svg","assets/social.png"]) {
    assert.ok(html.includes(path));
    assert.ok((await readFile(new URL("../"+path, import.meta.url))).length > 0);
  }
});
