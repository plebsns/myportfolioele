export const $=s=>document.querySelector(s);
export const $$=s=>[...document.querySelectorAll(s)];
export const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
import {dictionary} from "./i18n.js";
export function read(k,f){try{return localStorage.getItem(k)||f}catch{return f}}
export function save(k,v){try{localStorage.setItem(k,v)}catch{}}
export let lang=read("language","en")==="cs"?"cs":"en";
export function setLanguage(v){lang=v==="cs"?"cs":"en";save("language",lang)}
export const t=k=>dictionary[lang][k]??k;
export const status=s=>`<span class="status ${escape(s.toLowerCase())}">${escape(s)}</span>`;
export const paths = {
  X:'<path d="M4 3h4l12 18h-4zM20 3 4 21"/>',
  MakerWorld:'<path d="m3 8 9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5m-9 5v9"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  "arrow-right":'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  moon:'<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1m-1 7h1m-1 7h1"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  external:'<path d="M13 4h7v7m0-7L10 14M10 5H5v15h15v-6"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  GitHub:'<path d="M9 19c-4 1-4-2-6-2m12 5v-4c0-1-.3-2-1-2.5 3-.4 6-1.5 6-6.5 0-1.3-.5-2.5-1.5-3.5.2-.6.7-2-.2-3.5 0 0-1.2-.4-3.8 1.5a13 13 0 0 0-7 0C4.9 1.6 3.7 2 3.7 2c-.9 1.5-.4 2.9-.2 3.5C2.5 6.5 2 7.7 2 9c0 5 3 6.1 6 6.5-.7.5-1 1.5-1 2.5v4"/>',
  LinkedIn:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7m0-10v.1M12 17v-7m0 3c0-4 5-4 5 0v4"/>',
  YouTube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>',
  Printables:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  Hackaday:'<path d="m12 2 2 6 6-2-3 6 5 3-7 1-3 6-3-6-7-1 5-3-3-6 6 2z"/>',
  CV:'<path d="M5 2h10l4 4v16H5zM15 2v5h4M8 12h8m-8 4h8"/>'
};
export const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]||""}</svg>`;
export function hydrateIcons(root=document) { root.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon)); }
