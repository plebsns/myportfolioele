import test from "node:test";
import assert from "node:assert/strict";
import {parseRoute} from "../src/routes.js";
import {projectBody,copyButton} from "../src/cases.js";
import {projects} from "../src/data.js";
import {downloads} from "../src/workspace-data.js";

test("detail hashes are shareable and constrained to known route types",()=>{
  assert.deepEqual(parseRoute("#Project/PRJ-001"),{kind:"project",id:"prj-001",key:"project/prj-001"});
  for(const hash of ["#projects","#file/../secret","#note/","https://example.com","#unknown/a"])
    assert.equal(parseRoute(hash),null);
  for(const file of downloads)assert.ok(parseRoute("#file/"+file[5]));
});
test("theater views include copyable specs, resources and appropriate revision comparisons",()=>{
  for(const p of projects){
    const html=projectBody(p);
    assert.match(html,/id="theater-title"/);
    assert.match(html,/data-copy-text=/);
    assert.match(html,/BOM highlights/);
    assert.match(html,/data-route href="#demo\//);
    assert.match(html,/data-bookmark=/);
  }
  assert.match(projectBody(projects[1]),/data-compare/);
  assert.match(projectBody(projects[3]),/data-compare/);
  assert.doesNotMatch(projectBody(projects[4]),/data-compare/);
  assert.match(copyButton('<script>"'),/&lt;script&gt;&quot;/);
});
