import {projects} from "./data.js";
import {tutorials,products,settingsDefault} from "./platform-data.js";
const key="plebsns-workshop-demo-v1";
const clone=x=>JSON.parse(JSON.stringify(x));
const initial=()=>({
  projects:clone(projects),tutorials:clone(tutorials),products:clone(products),
  orders:[{id:"LAB-DEMO-001",date:"2026-12-10",items:[{sku:"LAB-FIT-05",name:"M3 Fit Coupon Files",variant:"STL + SCAD",qty:1,price:390,digital:true}],total:390}],
  messages:[{name:"Bench reviewer",email:"reviewer@example.org",topic:"Hardware collaboration",message:"I would like to discuss a low-voltage sensor carrier with an I2C connector and a printed DIN mount.",date:"2026-12-11"}],
  settings:clone(settingsDefault),cart:[]
});
let saved;
try{saved=JSON.parse(localStorage.getItem(key)||"null")}catch{}
const seed=initial(),pristine=clone(seed);
export const state={...seed,...(saved&&typeof saved==="object"?saved:{})};
// Keep the project array shared with the existing case-study and filter components.
projects.splice(0,projects.length,...state.projects);state.projects=projects;
export function persist(){try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}}
export function reset(){
  const fresh=clone(pristine);
  projects.splice(0,projects.length,...fresh.projects);Object.assign(state,fresh,{projects});persist();
}
// Capture the original project definitions before applying any saved edits.
