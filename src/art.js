// Original vector illustrations. Replace with project photos using image in data.js.
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const p = (x,y,z=0) => [310 + (x-y)*0.92, 130 + (x+y)*0.45-z];
const pts = a => a.map(v=>p(...v).map(n=>n.toFixed(1)).join(",")).join(" ");
const poly = (a,fill,stroke="#50a6b0",sw=1) => `<polygon points="${pts(a)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const line = (a,stroke="#40a2ad",sw=1) => `<polyline points="${pts(a)}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
function box(x,y,z,w,d,h,top="#173e48",side="#122c37") {
  return poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],top)
    +poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z-h],[x,y+d,z-h]],side)
    +poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z-h],[x+w,y,z-h]],"#10232e");
}
function wheel(x,y,z,r=32) {
  const ring=(yy,rr)=>Array.from({length:32},(_,i)=>[x+rr*Math.cos(i*Math.PI/16),yy,z+rr*Math.sin(i*Math.PI/16)]);
  const a=ring(y,r), b=ring(y+15,r);
  let s="";
  for(let i=0;i<32;i++) {let j=(i+1)%32;s+=poly([a[i],a[j],b[j],b[i]],i%2?"#1b303a":"#263f48","#38515c",.7);}
  s+=poly(b,"#14242e","#52727c",1.3)+poly(ring(y+15,r*.65),"#244854","#5b8791",1.2)+poly(ring(y+15,r*.24),"#5b9299","#8ac5c7",1);
  for(let i=0;i<6;i++) {let t=i*Math.PI/3;s+=line([[x+r*.3*Math.cos(t),y+15,z+r*.3*Math.sin(t)],[x+r*.58*Math.cos(t),y+15,z+r*.58*Math.sin(t)]],"#5b8992",2);}
  return s;
}
function board(x=0,y=0,z=30,w=210,d=145) {
  let s=box(x,y,z,w,d,5,"#174d50","#12323b");
  for(let i=0;i<9;i++) {
    let xx=x+12+i*(w-24)/9;
    s+=line([[xx,y+8,z+1],[xx,y+d*.28,z+1],[xx+8,y+d*.4,z+1],[xx+8,y+d*.83,z+1]],"#348388",.9);
  }
  for (const [xx,yy] of [[x+7,y+7],[x+w-7,y+7],[x+7,y+d-7],[x+w-7,y+d-7]]) {
    s+=poly(Array.from({length:12},(_,i)=>[xx+3*Math.cos(i*Math.PI/6),yy+3*Math.sin(i*Math.PI/6),z+1]),"#091820","#69aaa9",1);
  }
  return s;
}
function chip(x,y,z,w,d) {
  let s=box(x,y,z+6,w,d,6,"#263944","#172832");
  for(let i=0;i<7;i++) {
    let xx=x+3+i*(w-6)/6;
    s+=line([[xx,y-4,z],[xx,y,z+3]],"#a1b5b6",1.5)+line([[xx,y+d,z+3],[xx,y+d+4,z]],"#a1b5b6",1.5);
  }
  return s;
}
function robot() {
  let s=wheel(34,-22,27)+wheel(176,-22,27);
  s+=box(8,3,22,194,139,8,"#243c48","#172b36");
  s+=board(0,0,42);
  s+=chip(76,45,43,47,38)+box(15,35,53,28,40,11,"#345f66","#16313a");
  s+=box(145,30,51,32,28,9,"#32656a","#17343c");
  s+=box(140,90,54,30,27,12,"#315661","#192d39");
  for(let i=0;i<4;i++) s+=box(20+i*14,105,51,9,13,9,"#b09a63","#685c39");
  s+=box(63,5,57,38,12,15,"#263c4b","#172732");
  s+=wheel(34,139,27)+wheel(176,139,27);
  return s;
}
function artwork(type) {
  if(type==="robot") return robot();
  if(type==="pcb") {
    let s=board(12,5,20,190,135)+chip(80,48,21,42,30);
    for(let i=0;i<3;i++) s+=box(25+i*48,100,35,25,24,15,"#53646b","#293d46");
    return s+box(145,15,37,35,22,17,"#9f783b","#705226")+box(22,20,34,27,21,14,"#277c82","#17454e");
  }
  if(type==="station") return box(25,5,30,160,120,23,"#254953","#142c39")+board(42,22,36,125,85)+chip(75,42,37,34,25)+box(45,76,45,28,16,9,"#478b85","#214a50")+box(140,32,48,20,37,12,"#759c93","#28505a");
  if(type==="gripper") return box(28,20,20,150,110,15,"#244550","#172c37")+box(57,38,65,66,72,45,"#37636a","#1c3945")+box(120,32,55,72,20,17,"#477b82","#254653")+box(120,101,55,72,20,17,"#477b82","#254653")+box(180,32,48,23,20,16)+box(180,101,48,23,20,16);
  if(type==="load") {
    let s=box(12,8,18,190,130,14,"#25434c","#152c37")+board(20,14,24,170,115);
    for(let i=0;i<8;i++) s+=box(30+i*10,20,58,5,63,34,"#46636e","#29404a");
    return s+box(125,40,39,55,49,15,"#1e555b","#17343e")+box(135,47,41,33,26,2,"#2c8290","#21434a");
  }
  return box(20,10,20,175,125,18,"#244751","#17323c")+box(32,22,76,150,100,56,"#28525c","#193641")+box(48,38,83,115,68,7,"#38717a","#20434e")+box(76,54,96,55,35,13,"#5b8b8b","#31515a");
}
export function illustration(type, hero=false) {
  // The hero uses a larger drawing and instrument-style annotations.
  const transform=hero?"translate(-25 -8) scale(1.09)":"translate(0 0)";
  const label={robot:"4WD PLATFORM",pcb:"POWER PCB",station:"SENSOR NODE",gripper:"GRIPPER JOINT",load:"DC LOAD",dryer:"DRYING RIG"}[type]||"ASSEMBLY";
  return `<svg viewBox="0 0 620 360" role="img" aria-label="${esc(label)} technical illustration" xmlns="http://www.w3.org/2000/svg">
    <g opacity=".45" stroke="#34717b" stroke-width="1" fill="none"><path d="M25 35h15m-15 0v15M595 35h-15m15 0v15M25 325h15m-15 0v-15M595 325h-15m15 0v-15"/><path d="M310 15v9m-5-4h10M310 335v9m-5-4h10"/></g>
    <g transform="${transform}">${artwork(type)}</g>
    ${hero?`<g fill="none" stroke="#4e8d96" stroke-width="1"><path d="M205 145H115L85 115H43"/><path d="M423 186h75l30-30h48"/><circle cx="205" cy="145" r="3" fill="#50c5c7"/><circle cx="423" cy="186" r="3" fill="#50c5c7"/><path d="M180 295l195 0m-195-5v10m195-10v10" stroke-dasharray="3 3"/></g>
    <g fill="#80aab2" font-family="monospace" font-size="9" letter-spacing="1"><text x="43" y="106">CARRIER PCB</text><text x="516" y="146">DRIVE</text><text x="238" y="310">4 × ENCODER</text></g>`:""}
  </svg>`;
}
