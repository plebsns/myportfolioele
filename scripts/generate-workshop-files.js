import {mkdir,writeFile} from "node:fs/promises";
import {projects} from "../src/data.js";
const root=new URL("../assets/files/",import.meta.url);
const csv=v=>'"'+String(v??"").replaceAll('"','""')+'"';
for(const p of projects) {
  const rows=[["Component","Part / value","Package","Purpose","Qty"],...p.bom];
  await writeFile(new URL(p.id+"-bom.csv",root),rows.map(r=>r.map(csv).join(",")).join("\n")+"\n");
}
