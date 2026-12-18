import {$,escape as esc,read,save} from "./ui.js";
const colors=["Black","Brown","Red","Orange","Yellow","Green","Blue","Violet","Gray","White"];
export function initLabTools(){
  const opts=colors.map((c,i)=>`<option value="${i}">${c} · ${i}</option>`).join("");
  $("#band-one").innerHTML=opts;$("#band-two").innerHTML=opts;
  $("#band-mult").innerHTML=colors.map((c,i)=>`<option value="${i}">${c} · ×10^${i}</option>`).join("")+'<option value="-1">Gold · ×0.1</option><option value="-2">Silver · ×0.01</option>';
  $("#band-one").value="1";$("#band-two").value="0";$("#band-mult").value="2";
  function calculate(){
    const f=new FormData($("#led-calc")),v=Number(f.get("supply")),vf=Number(f.get("forward")),ma=Number(f.get("current"));
    if(!v||!vf||!ma||v<=vf||ma<=0)$("#led-result").textContent="Enter a supply above the LED voltage and a positive current.";
    else {
      const r=(v-vf)/(ma/1000),power=(ma/1000)**2*r;
      const e12=[1,1.2,1.5,1.8,2.2,2.7,3.3,3.9,4.7,5.6,6.8,8.2,10];
      const scale=10**Math.floor(Math.log10(r)),standard=e12.find(x=>x*scale>=r)*scale;
      $("#led-result").textContent=`R = ${r.toFixed(1)} Ω · E12 ≥ ${standard.toPrecision(3)} Ω · dissipation ${power.toFixed(3)} W. Choose a rated resistor with margin.`;
    }
    const a=+$("#band-one").value,b=+$("#band-two").value,m=+$("#band-mult").value,t=+$("#band-tol").value;
    $("#band-result").textContent=a===0?"First band cannot be black.":`${((a*10+b)*10**m).toLocaleString("en-US")} Ω ±${t}%`;
  }
  $("#tools-dialog").addEventListener("input",calculate);
  $("#led-calc").addEventListener("submit",e=>e.preventDefault());calculate();
  const ambient=$("#ambient-toggle");
  function paint(on){
    ambient.setAttribute("aria-pressed",String(on));
    ambient.querySelector("span").textContent=on?"Lab ambient: rain & soldering iron":"Lab ambient: muted";
    document.body.classList.toggle("ambient-on",on);
  }
  paint(read("ambient-wave","false")==="true");
  ambient.addEventListener("click",()=>{const on=ambient.getAttribute("aria-pressed")!=="true";save("ambient-wave",String(on));paint(on)});
}
