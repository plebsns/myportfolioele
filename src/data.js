// Replace sample identity, contact details, metrics and links before publishing.
export const profile = {
  name: "plebsns", // [PLACEHOLDER: full name or handle]
  title: "Electronics & Embedded Systems Engineer",
  location: "[PLACEHOLDER: City, Country / CET]",
  availability: "Open to internships & hardware collaborations",
  email: "[PLACEHOLDER: email]",
  links: { GitHub: "https://github.com/plebsns", LinkedIn: "[PLACEHOLDER: LinkedIn URL]",
    Printables: "[PLACEHOLDER: Printables URL]", MakerWorld: "[PLACEHOLDER: MakerWorld URL]",
    Hackaday: "[PLACEHOLDER: Hackaday URL]", YouTube: "[PLACEHOLDER: YouTube URL]",
    X: "[PLACEHOLDER: X URL]", CV: "[PLACEHOLDER: CV path]" },
  // Sample figures. Replace with verified personal totals.
  metrics: [["14+", "Hardware builds"], ["6+", "Custom PCBs"], ["3+", "Years building"], ["100%", "Hands-on prototyping"]],
  about: "[PLACEHOLDER: Share how you started building electronics and the first system you brought to life.] I enjoy the patient work of making a system reliable, from a first breadboard test to a neatly fitted enclosure. I keep notes on what failed and what changed in the next revision.",
  looking: "[PLACEHOLDER: Add the roles, research or collaborations you are looking for.]"
};
export const stages = [
  ["Spec & CAD", "Define load, envelope and interfaces. Model mounting and cable clearance in parametric CAD."],
  ["Schematic & PCB", "Capture power and signal paths in KiCad. Run ERC/DRC and review return paths."],
  ["Bring-up & test", "Check shorts, current-limit the supply, then probe rails and buses with a scope and logic analyzer."],
  ["Firmware & control", "Implement drivers, state machines and feedback loops. Verify timing and fault recovery."],
  ["Enclosure & deploy", "Print fit coupons, assemble with inserts and test the complete system under load."]
];
export const domains = ["PCB & Electronics", "Microcontrollers & Firmware", "Robotics", "Automation", "3D Printing & CAD"];
export const lab = [
  ["Embedded systems", "ESP32 / STM32 / RP2040 / AVR", "C / C++ · FreeRTOS · PlatformIO · ESP-IDF", "I2C · SPI · UART · CAN · PWM · ADC"],
  ["PCB & electronics", "KiCad · [PLACEHOLDER: other EDA tools]", "Schematic capture · layout · ERC / DRC", "SMD / THT assembly · rework · staged bring-up"],
  ["Robotics & automation", "PID · encoders · state machines", "Motor control · telemetry · watchdogs", "MQTT · Node-RED · Home Assistant"],
  ["Mechanical & fabrication", "Fusion 360 / FreeCAD / Onshape [PLACEHOLDER]", "Parametric CAD · inserts · fit tests", "PLA · PETG · ASA · TPU"]
];
export const equipment = [
  ["Oscilloscope", "[PLACEHOLDER: model / bandwidth]"], ["Logic analyzer", "[PLACEHOLDER: channels / sample rate]"],
  ["Bench supply", "[PLACEHOLDER: voltage / current]"], ["Multimeter", "[PLACEHOLDER: model]"],
  ["Soldering / hot air", "[PLACEHOLDER: station]"], ["3D printer", "[PLACEHOLDER: model]"],
  ["Mechanical tools", "[PLACEHOLDER: calipers / crimper]"]
];
export const bench = [
  ["Filament drying rig", "TESTING", "2026-12-12", "Measure temperature uniformity across the spool.", "PRJ-006"],
  ["4WD controller", "TUNING PID", "2026-12-10", "Tune the speed loop under uneven wheel loading.", "PRJ-001"],
  ["Gripper revision", "PRINTING V3", "2026-12-08", "Check backlash after the next bearing fit print.", "PRJ-004"]
];
// Each project is an illustrative sample. Replace all measurements and debugging
// records with your own verified results. Set image to a relative photo path.
export const projects = [
  {
    id:"PRJ-001", title:"Autonomous 4WD Mobile Robot", short:"Autonomous 4WD Mobile Robot",
    summary:"A four-wheel platform with encoder feedback, obstacle sensing and a custom carrier PCB.",
    domains:[domains[2],domains[1],domains[0]], tags:["ESP32","PID","ToF","KiCad"], rev:"2.0", status:"VERIFIED", year:2026, complexity:5, art:"robot",
    problem:"Build a compact mobile base that maintains wheel speed as surface load changes.",
    constraints:"Four geared motors, limited chassis volume and a noisy shared battery supply.",
    solution:"A custom carrier routes encoder and sensor signals to an ESP32. Independent speed loops drive the wheels while a ToF sensor gates forward motion.",
    specs:[["Supply","2S Li-ion / 7.4 V nominal"],["Controller","ESP32 / 240 MHz"],["Interfaces","I2C, PWM, quadrature"],["Chassis","PETG / modular"],["Firmware","C++ / FreeRTOS"]],
    hardware:"Two motor driver channels per side feed the geared motors. The carrier separates motor return paths from sensor ground and includes bulk decoupling near the drivers. Bring up the logic rail before connecting motors.",
    firmware:"A periodic control task reads encoder counts, estimates speed and applies a bounded PID output. A supervisor stops motion on stale range data or a watchdog fault.",
    mechanical:"A two-piece PETG chassis uses heat-set inserts and slotted motor mounts. Print the base flat and verify wheel clearance with a fit coupon.",
    bom:[["MCU","ESP32","Module","Control","1"],["Motor driver","Dual H-bridge","SMD","Motor power","2"],["Range sensor","ToF module","Module","Obstacle sensing","1"]],
    blocks:[["Power rail","2S battery feeds the motor drivers and a separate logic regulator."],["ESP32","The control task reads encoders and commands wheel PWM."],["Sensors","The IMU and ToF sensor share the I2C bus."],["Drive","Two dual H-bridges drive four geared motors."],["Telemetry","The serial console reports speed and fault state."]],
    revisions:[["0.1","Bench wiring","Encoder polarity differed between sides.","The motors were mounted in opposite orientations.","Normalize direction in the encoder driver."],["1.0","Motor test","Logic reset on stall.","Motor transients pulled down the shared rail.","Separate logic supply and add local bulk capacitance."],["2.0","Carrier PCB","Intermittent range reads.","Long I2C wiring increased bus capacitance.","Shorten I2C routing and validate pull-ups."]]
  },
  {
    id:"PRJ-002", title:"Dual-Channel Motor Driver PCB", summary:"A protected power distribution board with current sensing and two motor outputs.",
    domains:[domains[0]], tags:["KiCad","INA219","12 V","PCB"], rev:"1.2", status:"VERIFIED", year:2026, complexity:4, art:"pcb",
    problem:"Consolidate motor power and current monitoring onto a serviceable board.",
    constraints:"Two-layer routing, connector current ratings and transient loads.",
    solution:"A protected input feeds two motor channels and a buck regulator. An INA219 measures the input shunt.",
    specs:[["Input","12 V nominal"],["Board","2 layers / 1.6 mm"],["Telemetry","I2C / INA219"],["Connectors","XT60 / JST"],["Regulator","Buck / 5 V"]],
    hardware:"Use reverse-polarity protection and a TVS at the input. Keep switching loops compact and route shunt sense traces as a Kelvin pair. Check resistance to ground before current-limited power-on.",
    firmware:"A small I2C driver reads shunt and bus voltage. Apply the shunt calibration factor and flag overcurrent in the host controller.",
    mechanical:"Mount the PCB on insulated standoffs. Leave access to the power connectors and provide clearance around the regulator.",
    bom:[["Current monitor","INA219","SOIC-8","Measurement","1"],["Protection","TVS diode","SMBJ","Transient clamp","1"],["Input","XT60","THT","Power input","1"]],
    blocks:[["Input","The protected 12 V input feeds the distribution plane."],["Buck","The buck regulator supplies the logic rail."],["Shunt","INA219 measures the input current through a Kelvin connection."],["Outputs","Two protected branches feed the motor drivers."],["I2C","The host reads bus and shunt voltage over I2C."]],
    revisions:[["0.1","Power sketch","Connector footprint mismatch.","The footprint used the wrong pin spacing.","Check the mating part drawing."],["1.0","First board","Noisy current readings.","Sense traces shared the load-current path.","Route Kelvin sense lines separately."],["1.2","Layout update","Input ringing under load.","Input lead inductance formed a resonant path.","Review input damping and clamp placement."]]
  },
  {
    id:"PRJ-003", title:"Environmental Control Station", summary:"A weather-resistant sensor node with MQTT telemetry and fail-safe relay control.",
    domains:[domains[3],domains[1]], tags:["ESP32","MQTT","BME280","PETG"], rev:"1.1", status:"ACTIVE", year:2026, complexity:3, art:"station",
    problem:"Monitor local temperature and humidity and switch a low-voltage load reliably.",
    constraints:"Condensation, network outages and sensor failures.",
    solution:"An ESP32 publishes BME280 readings over MQTT and applies local switching rules with a safe timeout.",
    specs:[["Supply","5 V DC"],["Sensor","BME280 / I2C"],["Network","Wi-Fi / MQTT"],["Enclosure","Gasketed PETG"],["Control","Local state machine"]],
    hardware:"Use a transistor or rated relay module with a flyback path for inductive loads. Keep sensor wiring away from switched current paths.",
    firmware:"Sample on a fixed interval, publish with reconnect backoff and set outputs to a safe state when readings expire.",
    mechanical:"Use a gasket groove and protected vent. Position the sensor away from regulator heat and direct rain.",
    bom:[["MCU","ESP32","Module","Network","1"],["Sensor","BME280","Module","Environment","1"],["Relay","DC relay module","Module","Switching","1"]],
    blocks:[["5 V rail","The DC input supplies the node and relay module."],["ESP32","The local state machine evaluates sensor readings."],["BME280","Temperature, humidity and pressure arrive over I2C."],["Relay","A protected output switches the low-voltage load."],["MQTT","Telemetry is published with reconnect backoff."]],
    revisions:[["0.1","Sensor test","Readings drifted near the regulator.","Heat coupling.","Move the sensor to a vented compartment."],["1.0","Field node","Lost broker connection.","Reconnect stalled the loop.","Add nonblocking backoff."],["1.1","Enclosure","Moisture near cable entry.","Poor strain relief.","Add a sealed cable gland."]]
  },
  {
    id:"PRJ-004", title:"Modular Robotic Gripper", summary:"A parametric, 3D-printed joint and gripper with replaceable fingers and reduction drive.",
    domains:[domains[4],domains[2]], tags:["CAD","PETG","Servo","DfM"], rev:"3.0", status:"VERIFIED", year:2025, complexity:3, art:"gripper",
    problem:"Make a serviceable gripper with interchangeable fingers for small parts.",
    constraints:"Printed bearing seats, backlash and limited servo torque.",
    solution:"A modular joint uses a servo and belt reduction with replaceable fingers and heat-set inserts.",
    specs:[["Actuation","Hobby servo"],["Material","PETG"],["CAD","Parametric"],["Fasteners","M3 heat-set inserts"]],
    hardware:"A separate regulated servo supply shares a signal reference with the controller. Check stall current and mechanical end stops.",
    firmware:"Map commanded opening to bounded servo positions. Limit slew rate and stop commands at the calibrated travel limits.",
    mechanical:"Orient finger layers along the load path. Test bearing seats and insert bosses before printing the full assembly.",
    bom:[["Servo","Metal gear","Module","Actuation","1"],["Insert","M3 brass","Heat-set","Assembly","6"],["Belt","Timing belt","Loop","Reduction","1"]],
    blocks:[["Servo supply","A regulated supply delivers the servo stall current."],["Controller","Bounded position commands set the opening."],["Limits","Travel limits are established during calibration."],["Servo","A belt reduction drives the joint."],["UI","The host sends the requested gripper opening."]],
    revisions:[["0.1","Fit coupon","Bearing seat too tight.","Print shrinkage.","Adjust the parametric clearance."],["1.0","First joint","Excess backlash.","Flexible drive mount.","Add a tension adjustment."],["3.0","Modular fingers","Finger roots cracked.","Layer direction crossed the load.","Rotate print orientation."]]
  },
  {
    id:"PRJ-005", title:"Programmable DC Electronic Load", summary:"A benchtop constant-current load with thermal monitoring, OLED UI and calibration logging.",
    domains:[domains[0],domains[3]], tags:["ADC","OLED","C++","Calibration"], rev:"1.0", status:"VERIFIED", year:2025, complexity:4, art:"load",
    problem:"Repeatably test low-voltage DC supplies at adjustable current.",
    constraints:"MOSFET safe operating area, heatsink temperature and measurement error.",
    solution:"A controlled current sink measures shunt voltage and shuts down when temperature exceeds its limit.",
    specs:[["Mode","Constant current"],["Display","I2C OLED"],["Input","Low-voltage DC"],["Cooling","Heatsink / fan"]],
    hardware:"Size the pass device against its DC safe operating area. Use a Kelvin shunt connection and an independent thermal cutoff.",
    firmware:"Read the encoder and ADC, apply a fitted calibration curve, and disable the load on overtemperature.",
    mechanical:"Mount the heatsink with an insulated interface and keep airflow clear of the display and wiring.",
    bom:[["Pass device","Linear-rated MOSFET","TO-220","Current sink","1"],["Shunt","Low-ohm resistor","Power SMD","Sense","1"],["Display","OLED","Module","UI","1"]],
    blocks:[["DC input","The supply under test feeds the current sink."],["Controller","The MCU sets the current reference and reads the ADC."],["Shunt","A Kelvin connection measures load current."],["Pass device","The linear-rated MOSFET dissipates load power."],["OLED","The display shows current, voltage and temperature."]],
    revisions:[["0.1","Current loop","Oscillation at low current.","Loop compensation.","Verify stability with a scope."],["1.0","Calibration","Offset at low range.","ADC offset.","Record a multi-point calibration."]]
  },
  {
    id:"PRJ-006", title:"Automated Filament Drying Rig", summary:"An instrumented drying chamber with PID temperature control and independent safety cutoff.",
    domains:[domains[3],domains[4]], tags:["PID","PETG","Thermistor","SSR"], rev:"0.3", status:"WIP", year:2026, complexity:3, art:"dryer",
    problem:"Dry filament at a repeatable temperature while recording chamber conditions.",
    constraints:"Uniform airflow, material temperature limits and safe heater shutdown.",
    solution:"A low-voltage heater and fan are controlled with a bounded PID loop. An independent cutoff interrupts heating on overtemperature.",
    specs:[["Control","PID / bounded output"],["Sensor","Thermistor"],["Logging","Serial / CSV"],["Safety","Independent thermal cutoff"]],
    hardware:"Use a suitably rated switching device and fuse. Verify the independent cutoff before heating and keep the sensor away from direct heater radiation.",
    firmware:"Sample temperature, filter readings and update the controller at a fixed interval. Disable heating if the sensor is disconnected or readings exceed limits.",
    mechanical:"Use temperature-rated chamber materials, insulated wiring and a removable spool mount. Check hot spots before prolonged operation.",
    bom:[["Sensor","Thermistor","Probe","Temperature","2"],["Switch","Rated MOSFET module","Module","Heater control","1"],["Cutoff","Thermal fuse","Inline","Protection","1"]],
    blocks:[["DC supply","A fused low-voltage supply powers the heater."],["Controller","A bounded PID loop regulates the heating output."],["Thermistors","Two probes log chamber temperature."],["Heater","A rated switch controls heating with independent cutoff."],["CSV log","Serial readings record temperature and duty cycle."]],
    revisions:[["0.1","Sensor logging","Uneven chamber readings.","Poor airflow.","Add a circulation fan."],["0.2","Control test","Temperature overshoot.","Integral windup.","Add output limits and anti-windup."],["0.3","Uniformity test","Hot spot near inlet.","Air path too direct.","Test a revised baffle."]]
  }
];
