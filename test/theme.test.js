import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

function luminance(hex) {
  const [r,g,b]=hex.match(/../g).map(x=>parseInt(x,16)/255)
    .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
}
function contrast(a,b) {
  const x=luminance(a),y=luminance(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
test("cozy text and action tokens meet 4.5:1 on their primary surfaces",async()=>{
  const css=await readFile(new URL("../src/cozy.css",import.meta.url),"utf8");
  const blocks=[css.split('[data-theme="dark"]')[0],css.split('[data-theme="dark"]')[1].split("body {")[0]];
  for(const block of blocks){
    const token=name=>block.match(new RegExp("--"+name+":#([0-9a-f]{6})","i"))?.[1];
    for(const text of ["text-ink","text-sub","text-faint"])
      for(const bg of ["bg-page","bg-card","bg-card-alt"])
        assert.ok(contrast(token(text),token(bg))>=4.5,text+" on "+bg);
    for(const action of ["cta-green","cta-green-hover"])assert.ok(contrast("ffffff",token(action))>=4.5,action);
  }
});
test("bundled variable fonts have WOFF2 signatures",async()=>{
  for(const family of ["plus-jakarta-sans","inter","jetbrains-mono"])
    for(const subset of ["latin","latin-ext"]){
      const file=await readFile(new URL(`../assets/fonts/${family}-${subset}-wght-normal.woff2`,import.meta.url));
      assert.equal(file.subarray(0,4).toString(),"wOF2");
    }
});
