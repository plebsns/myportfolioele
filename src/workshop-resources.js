// Public workshop records and file paths. All files are served from the repository.
const root="assets/files/";
export const files=[
  {id:"cv",title:"Engineering CV",format:"PDF",rev:"1.0",path:root+"sample-cv.pdf",description:"Illustrative engineering profile and selected build references."},
  {id:"mount-stl",title:"Slotted bench mount",format:"STL",rev:"1.0",path:root+"mount.stl",description:"30 × 20 × 7 mm test mount with two through slots and a raised rib."},
  {id:"mount-scad",title:"Parametric bench mount",format:"SCAD",rev:"1.0",path:root+"mount.scad",description:"Editable OpenSCAD source for the slotted mount."},
  {id:"rover-code",title:"Rover PID firmware",format:"ZIP",rev:"1.0",path:root+"rover-firmware.zip",description:"ESP32 Arduino sketch, control.cpp and control.h with I2C IMU polling."},
  {id:"rover-ino",title:"Rover Arduino sketch",format:"INO",rev:"1.0",path:root+"firmware/RoverBench/RoverBench.ino",description:"ESP32 motor, encoder and MPU6050 integration. Download alongside control.cpp and control.h."},
  {id:"control-cpp",title:"Rover control implementation",format:"CPP",rev:"1.0",path:root+"firmware/RoverBench/control.cpp",description:"Bounded PID controller with state and timing fault checks."},
  {id:"control-h",title:"Rover control header",format:"H",rev:"1.0",path:root+"firmware/RoverBench/control.h",description:"Controller interface and state definitions for the rover sketch."},
  {id:"can-code",title:"CAN sensor node",format:"INO",rev:"1.0",path:root+"firmware/CanSensor/CanSensor.ino",description:"ESP32 TWAI transmitter and receiver at 500 kbit/s."},
  {id:"bom",title:"Rover bill of materials",format:"CSV",rev:"1.0",path:root+"PRJ-001-bom.csv",description:"Component quantities and package notes for the rover sample."},
  {id:"pin-csv",title:"Rover pin map",format:"CSV",rev:"1.0",path:root+"rover-pinout.csv",description:"GPIO, signal direction and logic-level reference."},
  {id:"checklist",title:"Schematic review checklist",format:"CSV",rev:"1.0",path:root+"schematic-checklist.csv",description:"Power, protection, routing and bring-up checks."},
  {id:"pinout",title:"Firmware and pinout guide",format:"PDF",rev:"1.0",path:root+"pinout-guide.pdf",description:"Interface map and staged bring-up checklist."},
  {id:"pcb-review",title:"LED indicator PCB release",format:"ZIP",rev:"1.0",path:root+"pcb-review.zip",description:"Sample Gerbers, drill data, schematic and BOM. Review before fabrication."},
  {id:"step",title:"Bench mount CAD",format:"STEP",rev:"1.0",path:root+"mount.step",description:"Faceted solid model of the slotted bench mount."}
];
export const projectFiles={
  "PRJ-001":[["RoverBench.ino",root+"firmware/RoverBench/RoverBench.ino"],["control.cpp",root+"firmware/RoverBench/control.cpp"],["control.h",root+"firmware/RoverBench/control.h"]],
  "PRJ-002":[["PowerMonitor.ino",root+"firmware/PowerMonitor/PowerMonitor.ino"]],
  "PRJ-003":[["EnvStation.ino",root+"firmware/EnvStation/EnvStation.ino"]],
  "PRJ-004":[["GripperBench.ino",root+"firmware/GripperBench/GripperBench.ino"]],
  "PRJ-005":[["LoadMonitor.ino",root+"firmware/LoadMonitor/LoadMonitor.ino"]],
  "PRJ-006":[["DryerBench.ino",root+"firmware/DryerBench/DryerBench.ino"]]
};
export const buildKinds={"PRJ-001":"Finished","PRJ-002":"Finished","PRJ-003":"Experiment","PRJ-004":"Finished","PRJ-005":"Finished","PRJ-006":"Test Print"};
export const walkthroughs={
  "PRJ-001":{path:"assets/files/rover-walkthrough.mp4",duration:24,chapters:[[0,"Power rail"],[6,"ESP32 control"],[12,"Encoder feedback"],[18,"Motor drive"]]},
  "PRJ-002":{path:"assets/files/power-walkthrough.mp4",duration:24,chapters:[[0,"Protected input"],[6,"Buck regulator"],[12,"Shunt sense"],[18,"Motor outputs"]]},
  "PRJ-003":{path:"assets/files/station-walkthrough.mp4",duration:24,chapters:[[0,"Sensor supply"],[6,"SHT31 bus"],[12,"ESP32 state"],[18,"Relay output"]]}
};
export const news=[
  {id:"rover-rev",date:"2026-12-16",category:"Builds & PCB",title:"Rover control loop and carrier notes",summary:"The rover case study now includes encoder timing, a staged power-on log and the ESP32 control source.",link:"#project/prj-001"},
  {id:"fit-release",date:"2026-12-14",category:"Shop & 3D",title:"Slotted mount files are ready",summary:"Inspect the STL, editable OpenSCAD source and faceted STEP model in the file library.",link:"#file/mount-stl"},
  {id:"can-guide",date:"2026-12-11",category:"Tutorials & Guides",title:"CAN bring-up field guide",summary:"A two-node bench procedure covers termination, bit timing and frame inspection.",link:"#tutorial/can-loop"},
  {id:"tools",date:"2026-12-08",category:"Site",title:"Pocket tools added to the header",summary:"Calculate LED series resistance and decode four-band resistor values at the bench.",link:"#view/tools"}
];
export const references=[
  {id:"s3",title:"ESP32-S3 interface notes",lines:[["GPIO","3.3V logic; check board pin availability"],["I2C","Choose free SDA/SCL pins and pull up to 3.3V"],["USB","GPIO19/20 can be used by native USB"]],note:"Pin assignments vary by module and board. Check its schematic before wiring."},
  {id:"stm32",title:"STM32F4 bus reference",lines:[["I2C","Common alternate functions include PB6/PB7 on some parts"],["SPI","Check the exact AF table for SCK, MISO and MOSI"],["SWD","SWDIO, SWCLK and GND for debug"]],note:"Alternate functions vary by part and package. Confirm the datasheet and board routing."},
  {id:"can",title:"CAN wiring checklist",lines:[["CANH / CANL","Twisted pair, matching polarity"],["Termination","120 Ω at each physical end"],["Reference","Connect signal grounds as appropriate"]],note:"With power off, two 120 Ω terminators in parallel measure approximately 60 Ω."},
  {id:"spi",title:"SPI and I2C quick checks",lines:[["SPI","Verify CPOL/CPHA and chip select timing"],["I2C","Check address and pull-up voltage"],["Scope","Use a short ground spring for fast edges"]],note:"Capture a known transaction before changing bus speed."}
];
export const shelf=[
  ["PLA","Stiff and easy to print. Use for fit checks away from heat."],
  ["PETG","More ductile than PLA. Dry filament and test insert fit."],
  ["ASA","Useful for outdoor parts. Use ventilation and an enclosure."],
  ["TPU","Flexible strain relief and feet. Start with a slow feed."],
  ["INA219","I2C current monitor. Match the shunt value to the board."],
  ["Buck regulator","Check input range, transient headroom and thermal margin."]
];
export const activityKinds=["Soldering","PCB layout","Firmware","3D printing"];
export function activityDays(today=new Date()){
  const end=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate()));
  return Array.from({length:182},(_,i)=>{
    const date=new Date(end);date.setUTCDate(end.getUTCDate()-(181-i));
    const seed=(i*17+Math.floor(i/7)*11+3)%23;
    return {date:date.toISOString().slice(0,10),level:seed<5?0:seed<11?1:seed<17?2:3,kind:activityKinds[(i+Math.floor(i/7))%4]};
  });
}
