import {$,$$} from "./ui.js";
export function initNavigation(){
  const nav=$(".desktop-nav"),top=$("#back-to-top"),reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const sections=["projects","downloads","lab","workbench","faq","contact"];
  let domain="all",frame=0,last="";
  function highlight(section){
    const key=section+":"+domain;if(key===last)return;last=key;
    nav.querySelectorAll(".is-current").forEach(el=>el.classList.remove("is-current"));
    nav.querySelectorAll("[aria-current]").forEach(el=>el.removeAttribute("aria-current"));
    let target=null;
    if(section==="projects"){
      if(domain==="Robotics"||domain==="Automation")target=nav.querySelector('a[data-domain="'+domain+'"]')?.closest("details")?.querySelector("summary");
      else if(domain==="3D Printing & CAD")target=nav.querySelector('a[data-domain="3D Printing & CAD"]:not(.nav-group a)');
      else target=nav.querySelector(".nav-group summary");
    }else if(section==="lab"||section==="workbench")target=nav.querySelector('a[href="#lab"]');
    else if(section)target=nav.querySelector('a[href="#'+section+'"]');
    if(target){target.setAttribute("aria-current","location");(target.closest("details")||target).classList.add("is-current")}
  }
  function update(){
    frame=0;
    const root=document.documentElement,range=Math.max(1,root.scrollHeight-window.innerHeight);
    const progress=Math.min(1,Math.max(0,window.scrollY/range));
    root.style.setProperty("--read-progress",String(progress));
    const header=$(".site-header").getBoundingClientRect().height+24;
    top.classList.toggle("is-visible",$(".canvas-hero").getBoundingClientRect().bottom<header);
    let current="";
    for(const id of sections){const el=$("#"+id);if(el&&el.getBoundingClientRect().top<=header)current=id}
    if(progress>.995)current="contact";
    highlight(current);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule);
  if("ResizeObserver" in window)new ResizeObserver(schedule).observe($("#main"));
  document.addEventListener("portfolio:domain",e=>{domain=e.detail;schedule()});
  top.hidden=false;
  top.addEventListener("click",()=>{
    window.scrollTo({top:0,behavior:reduced.matches||document.body.classList.contains("motion-paused")?"auto":"smooth"});
    $(".brand")?.focus({preventScroll:true});
  });
  document.addEventListener("click",e=>{
    const group=e.target.closest(".nav-group");
    $$(".nav-group[open]").forEach(d=>{if(d!==group)d.open=false});
  });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape")$$(".nav-group[open]").forEach(d=>{d.open=false;d.querySelector("summary")?.focus()});
  });
  update();
}
