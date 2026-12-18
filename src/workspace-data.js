// Workshop sample sessions, notes and release files.
export const views=[
  ["home","⌂","Home"],["builds","▦","Projects & PRs"],["buses","⌁","Schematic & Bus Issues"],
  ["auto","⟳","Automations"],["cad","◇","3D & CAD"],["bench","▤","Workbench Sessions"]
];
export const sessions=[
  ["stm32-foc-driver","buses","FOC timing study","Review current sampling alignment against PWM edges.","PRJ-002"],
  ["kicad-power-rev2","builds","Power board revision","Inspect input protection and Kelvin shunt routing.","PRJ-002"],
  ["pid-filament-dryer","auto","Dryer control loop","Check chamber temperature uniformity and cutoff behavior.","PRJ-006"],
  ["4wd-rover-kinematics","builds","Rover speed control","Compare encoder velocity estimates under uneven loading.","PRJ-001"],
  ["petg-bracket-fits","cad","Bracket fit coupons","Measure the M3 insert bore after printing PETG coupons.","PRJ-004"]
];
export const notes=[
  {id:"power",title:"PCB & Circuit Check",glyph:"〈〉",view:"builds",project:"PRJ-002",
   summary:"Input protection, power conversion and current sensing.",
   code:"VIN 12.0V → TVS → buck 5.0V\nINA219 · Kelvin shunt sense\nERC / DRC → Review before fabrication",
   terms:"pcb schematic power protection circuit buck tvs schottky ina219 shunt motor driver brownout voltage bom",
   detail:"Review the input clamp, reverse-polarity device and buck switching loop. Route the INA219 shunt as a Kelvin pair. Verify rail startup with a current-limited supply before loading the outputs."},
  {id:"bus",title:"Buses & Timing",glyph:"▦",view:"buses",project:"PRJ-001",
   summary:"Bus timing, sampling and fault recovery.",
   code:"I2C  400kHz · pull-up review\nCAN  500kb/s · termination\nPWM  → encoder sample → PID",
   terms:"firmware bus i2c spi uart can pwm dma rtos timing brownout fault motor driver v1 v2 oscilloscope",
   detail:"Capture I2C rise time and check bus recovery after a timeout. For motor control, align current sampling to the PWM cycle and log brownout events alongside rail measurements."},
  {id:"cad",title:"CAD & 3D Print Specs",glyph:"▤",view:"cad",project:"PRJ-004",
   summary:"Fit, material and print orientation notes.",
   code:"REV 2.1 · PETG / ASA\nClearance 0.20mm [sample]\nM3 heat-set · STL / STEP",
   terms:"cad 3d print printing pla petg asa tolerance clearance insert fusion step stl mechanical",
   detail:"Print a clearance coupon before the enclosure. Measure the actual bore and insert fit, then adjust the parametric model. Orient load-bearing layers along the main force path."},
  {id:"auto",title:"Automation & Fail-safes",glyph:"⟳",view:"auto",project:"PRJ-006",
   summary:"Sensor logging and independent cutoff checks.",
   code:"PID → bounded output\nSENSOR FAULT → heater off\nLOG → timestamp / °C",
   terms:"automation mqtt relay watchdog pid temperature thermal dryer safety",
   detail:"Test sensor disconnect and overtemperature shutdown before a long heating cycle. Log setpoint, measured temperature and output duty to evaluate overshoot."},
  {id:"brownout",title:"Motor brownout · v1 → v2",glyph:"⌁",view:"buses",project:"PRJ-001",
   summary:"Sample rail-reset investigation.",
   code:"v1 · shared rail → reset on stall\nv2 · separate logic rail\nProbe supply and ground under load",
   terms:"brownout motor driver i2c can reset voltage power v1 v2",
   detail:"The logic reset during a motor stall. The sample revision separates the logic regulator from the motor rail and adds local bulk decoupling. Verify the fix by capturing the logic rail under a repeatable load."}
];
export const snippets=[
  ["PCB & Power Protection","power","A compact review of input protection and power distribution.","Explore PCB & schematics"],
  ["Firmware, Buses & Faults","bus","Timing notes for embedded drivers and fault handling.","Inspect firmware & bugs"],
  ["3D Printing & Mechanical CAD","cad","Parametric fit checks for printed parts and enclosures.","Open CAD & 3D prints"]
];
export const stack=[["Ki","KiCad"],["MCU","STM32 / ESP32"],["CAD","Fusion 360"],["FDM","3D printing"],["LAB","Lab bench"],["I2C","Bus tools"]];
export const quotes=[
  ["Measure the rail under load before changing the firmware.","Workshop note 01","Power bring-up"],
  ["A second fit coupon can save a full enclosure reprint.","Workshop note 02","Mechanical fit"],
  ["A useful revision log records the failed test and the fix.","Workshop note 03","Design review"]
];
export const highlightMetrics=[["6","Illustrative build case studies"],["5","Engineering domains in the index"]];
export const downloads=[
  ["Engineering CV","PDF","v0.1","A sample engineering profile with skills and build references.","assets/files/sample-cv.pdf","cv"],
  ["PCB review bundle","ZIP","v1.2","Illustrative LED board Gerbers, drill data, schematic and BOM. Review before fabrication.","assets/files/pcb-review.zip","pcb-review"],
  ["Printed fit coupon","STL","v1.0","Printable mounting sample with an editable CAD model.","assets/files/mount.stl","fit-coupon"],
  ["Firmware & pinout guide","PDF","v1.0","Example ESP32 interface map and bring-up checklist.","assets/files/pinout-guide.pdf","pinout"]
];
export const pinoutRows=[
  ["I2C SDA","GPIO21","Check pull-up voltage"],
  ["I2C SCL","GPIO22","Check rise time"],
  ["PWM","GPIO18","Verify inactive state"],
  ["Encoder A","GPIO32","Check direction"],
  ["Encoder B","GPIO33","Check quadrature phase"]
];
export const labRules=[
  {id:"faults",label:"Include fault logs",notes:["bus","brownout","auto"]},
  {id:"cad",label:"Include CAD notes",notes:["cad"]}
];
export const faqs=[
  ["What is in the toolchain?","The sample workflow uses KiCad for PCB layout, C/C++ for firmware and parametric CAD for printed parts. Update these tools to reflect your own work."],
  ["How do you debug a new board?","Inspect assembly, check for shorts, then power the logic rail with a current limit. Measure rails and capture bus traffic before enabling loads."],
  ["Can I reuse the design files?","Check the license attached to each release. The sample files are provided for inspection and need validation before fabrication."],
  ["Are you open to internships?","The workshop profile is open to embedded and hardware collaborations. Use the contact form to share a role, location and timeline."],
  ["Do you take freelance prototypes?","For a prototype brief, include the required interfaces, supply range, enclosure constraints and test criteria. The demo contact form saves your request locally."]
];
