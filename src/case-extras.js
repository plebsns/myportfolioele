import {escape as esc} from "./ui.js";
export const firmwareExamples={
  "PRJ-001":"float error = target_rpm - measured_rpm;\nintegral = clamp(integral + error * dt, -limit, limit);\nfloat duty = clamp(kp * error + ki * integral, -1.0f, 1.0f);",
  "PRJ-002":"float current_a = shunt_v / shunt_ohms;\nif (current_a > current_limit_a) {\n  motor_enable = false;\n}",
  "PRJ-003":"if (!sensor_ok || elapsed_ms > timeout_ms) {\n  relay_request = false;\n  fault_latched = true;\n}",
  "PRJ-004":"float joint_deg = motor_deg / reduction_ratio;\nfloat command = clamp(target_deg, min_deg, max_deg);",
  "PRJ-005":"float error_a = setpoint_a - measured_a;\nfloat dac = clamp(dac + gain * error_a, 0.0f, dac_max);",
  "PRJ-006":"if (!sensor_valid || temperature_c > cutoff_c) {\n  heater_duty = 0;\n  fault_latched = true;\n}"
};
export const galleryLabels=["Assembly","Power path","Signal map","Wiring","Mechanical fit","Test plan"];
export function galleryDrawing(p,i){
  const labels=[p.title,p.specs[0]?.[1]||"Supply",p.tags.join(" / "),p.blocks.map(b=>b[0]).join(" → "),"Fit · "+p.specs.at(-1)?.[1],p.revisions.at(-1)?.[2]||"Verify response"];
  const title=galleryLabels[i],detail=labels[i];
  const nodes=p.blocks.slice(0,4);
  return `<svg viewBox="0 0 640 360" role="img" aria-label="${esc(title)} diagram" xmlns="http://www.w3.org/2000/svg">
    <rect width="640" height="360" fill="#19282a"/><g stroke="#3b5350" stroke-width="1" opacity=".6">
    ${Array.from({length:16},(_,n)=>`<path d="M${n*40} 0v360"/>`).join("")}
    ${Array.from({length:9},(_,n)=>`<path d="M0 ${n*40}h640"/>`).join("")}</g>
    <text x="24" y="34" fill="#8fd5ba" font-family="monospace" font-size="15">${esc(p.id)} / ${esc(title.toUpperCase())}</text>
    ${nodes.map(([name],n)=>`<g transform="translate(${22+n*153} 104)"><rect width="138" height="90" rx="12" fill="#283d38" stroke="#78b8a0" stroke-width="2"/><circle cx="18" cy="18" r="4" fill="#e1af65"/><text x="69" y="55" text-anchor="middle" fill="#e9eee6" font-size="15">${esc(name)}</text></g>`).join("")}
    <path d="M30 225h580" stroke="#78b8a0" stroke-dasharray="6 6"/>
    <text x="24" y="256" fill="#e1af65" font-size="15">Inspection focus</text>
    <foreignObject x="24" y="269" width="590" height="76"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#e9eee6;font:17px sans-serif">${esc(detail)}</div></foreignObject>
  </svg>`;
}
