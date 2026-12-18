// Workshop demonstration content. Prices are EUR cents; stock is shared across variants.
export const tutorials = [
  {
    id:"can-loop", title:"Bring up a CAN bus on an ESP32", category:"Tutorial", difficulty:"Intermediate", time:"45 min", published:true, project:"PRJ-001",
    summary:"Wire a two-node TWAI bench link, verify termination and inspect frames before enabling a motor.",
    parts:["2 × ESP32 development boards","2 × 3.3V-compatible CAN transceivers","2 × 120 Ω terminators","Current-limited 5V supply and twisted pair"],
    notes:"Connect CANH to CANH and CANL to CANL. Join signal grounds. Check transceiver logic levels and the ESP32 board pin map before connecting.",
    steps:[
      ["Check the unpowered bus","With both end terminators fitted, measure approximately 60 Ω between CANH and CANL. Remove extra termination before powering.",""],
      ["Configure the controller","Use the ESP-IDF TWAI driver with matching bit timing on both nodes. The example uses GPIO 21 for TX and GPIO 22 for RX; confirm board availability.","twai_general_config_t g = TWAI_GENERAL_CONFIG_DEFAULT(GPIO_NUM_21, GPIO_NUM_22, TWAI_MODE_NORMAL);\ntwai_timing_config_t t = TWAI_TIMING_CONFIG_500KBITS();"],
      ["Inspect traffic","Install and start the driver, then transmit a standard frame. Check the receive queue and error counters before connecting any actuator.","twai_message_t msg = { .identifier = 0x321, .data_length_code = 2, .data = {0x01, 0x2A} };\ntwai_transmit(&msg, pdMS_TO_TICKS(20));"]
    ], pitfalls:"A controller needs an acknowledging node in normal mode. Missing ground reference and mismatched bit rates can look like wiring faults."
  },
  {
    id:"power-bringup", title:"First power-on of a motor carrier", category:"Tutorial", difficulty:"Intermediate", time:"60 min", published:true, project:"PRJ-002",
    summary:"A staged, current-limited bring-up sequence for a low-voltage motor distribution board.",
    parts:["Current-limited bench supply","DMM and oscilloscope","Motor carrier with motors disconnected","Electronic load or rated resistor"],
    notes:"Identify VIN, GND and regulated 5V from the schematic. Confirm connector polarity with a continuity check. Keep motor outputs disconnected during the first power-on.",
    steps:[
      ["Inspect the assembly","Check diode orientation, solder bridges and connector polarity. Measure resistance from VIN to GND with the supply disconnected.",""],
      ["Bring up the logic rail","Set a conservative current limit based on the board design. Raise input voltage slowly while watching input current and the 5V rail.","# Example record format\nVIN=12.0V VOUT=5.0V load=disconnected"],
      ["Apply a controlled load","Add a rated load in steps. Probe ripple at the output capacitor using a short ground spring. Record temperature before connecting motors.",""]
    ], pitfalls:"A long probe ground lead can exaggerate switching noise. Stop if current rises unexpectedly or a component heats rapidly."
  },
  {
    id:"fit-coupon", title:"Tune a PETG insert fit coupon", category:"Tutorial", difficulty:"Beginner", time:"90 min", published:true, project:"PRJ-004",
    summary:"Find a repeatable insert bore and clearance for a printed gripper housing.",
    parts:["PETG filament","M3 heat-set inserts","Temperature-controlled insert tool","Digital calipers"],
    notes:"Start from the downloadable fit coupon. Insert dimensions vary by manufacturer, so measure the insert and consult its recommended pilot bore.",
    steps:[
      ["Print a small sample","Print the coupon flat with the same nozzle, layer height and wall count planned for the housing.",""],
      ["Measure and fit","Measure each bore and test the insert on a sacrificial sample. Record the bore that seats squarely without splitting the wall.",""],
      ["Update the model","Parameterize the chosen bore and print a second sample. Check pull-out and assembly fit before committing to a full enclosure.","// Example CAD parameters, in millimeters\ninsert_pilot = 4.2;\nwall = 2.4;"]
    ], pitfalls:"Do not treat nominal CAD dimensions as measured print dimensions. Avoid forcing a hot insert into a thin unsupported boss."
  },
  {
    id:"encoder-note", title:"Why the wheel speed estimate jitters", category:"Lab Note", difficulty:"Intermediate", time:"6 min read", published:true, project:"PRJ-001",
    summary:"A notebook entry on quantization, sampling windows and filtering encoder counts.",
    parts:["Quadrature encoder","Timestamped serial log","Wheel fixture"],
    notes:"At low speed a fixed sampling window may contain only a few counts. One additional edge then produces a large change in the estimated velocity.",
    paragraphs:[
      "A count-window estimator divides the displacement by elapsed time. With 360 counts per wheel revolution and a 10 ms window, one count corresponds to about 16.7 rpm. At a slow crawl, a sequence of zero and one count samples can therefore look like a wildly varying speed.",
      "Increasing the window to 100 ms improves the count resolution by a factor of ten, while adding delay to the feedback path. Compare the estimate against the raw edge timestamps and account for the delay before increasing the controller gains."
    ],
    steps:[
      ["Record raw counts","Log count delta and actual elapsed time for every sample. Compare the estimate at steady low speed.","float rpm = delta_counts * 60.0f / (counts_per_rev * dt_s);"],
      ["Compare estimators","A longer window reduces quantization but adds delay. Try an edge-period estimate at low speed and a count window at higher speed.",""],
      ["Check the loop","Apply a step command on a restrained test fixture. Compare settling and overshoot before changing PID gains.",""]
    ], pitfalls:"Use the encoder count definition after quadrature decoding and gearing. Incorrect counts per wheel revolution cause a scale error."
  },
  {
    id:"dryer-safety", title:"A fail-safe for a temperature-controlled dryer", category:"Article", difficulty:"Intermediate", time:"7 min read", published:true, project:"PRJ-006",
    summary:"How a sensor fault, independent cutoff and latched shutdown shape a small thermal controller.",
    parts:["Temperature sensor","Low-voltage heater test rig","Independent thermal cutoff"],
    notes:"A control loop can regulate temperature only while its sensor and output path behave as expected. Treat stale readings and a stuck output as separate failure modes.",
    paragraphs:[
      "The controller should distinguish a sensor read that failed from a valid reading that has stopped updating. Both conditions can leave the last temperature looking plausible. Timestamp each accepted sample and disable heating when its age exceeds the allowed interval.",
      "A switching device can fail closed even when firmware requests zero duty. An independent, appropriately rated thermal cutoff provides a separate protection path. Test that path with a qualified setup and document the reset procedure."
    ],
    steps:[
      ["Separate control from protection","Bound the requested duty cycle and shut the output off when readings are invalid or stale. Use an independent appropriately rated thermal cutoff.",""],
      ["Exercise the fault state","On a low-voltage test fixture, disconnect the sensor and verify the output turns off. Require a deliberate reset after the fault clears.","if (!sensor_ok || over_temp) {\n  heater_duty = 0;\n  fault_latched = true;\n}"],
      ["Review the log","Record temperature, requested duty and fault state. Check uniformity at multiple positions before selecting a working setpoint.",""]
    ], pitfalls:"Software cannot protect against every stuck switching device. Mains-powered heaters require qualified design and appropriate protective equipment."
  }
  ,{
    id:"rover-walkthrough",title:"Rover bring-up walkthrough",category:"Video Guide",difficulty:"Intermediate",time:"4 min preview",published:true,project:"PRJ-001",
    summary:"Follow an illustrated sequence from the power rail to encoder feedback and a restrained wheel test.",
    parts:["4WD rover carrier","Current-limited supply","Logic analyzer"],
    notes:"This is a narrated-by-captions schematic walkthrough. Keep the wheels clear of the bench during the first motor test.",
    steps:[
      ["Inspect the carrier","Check connector polarity and verify the logic rail with the motor outputs disconnected.",""],
      ["Check encoder direction","Turn one wheel by hand and confirm the decoded count direction.",""],
      ["Enable a restrained test","Command a low duty cycle and inspect speed feedback before tuning the controller.",""]
    ],pitfalls:"A reversed encoder direction can turn negative feedback into positive feedback. Disable output if speed rises unexpectedly."
  }
];
export const products = [
  {sku:"LAB-MDRV-21", name:"Dual Motor Driver PCB v2.1", category:"PCBs & Kits", price:1890, stock:8, art:"pcb", description:"Two-channel low-voltage motor carrier with protected input and current-sense pads.", variants:["Bare PCB","Assembly kit","Assembled"]},
  {sku:"LAB-SENS-01", name:"ESP32 Sensor Node Kit", category:"PCBs & Kits", price:2490, stock:12, art:"robot", description:"Sensor carrier, headers and BME280 module for a Wi-Fi telemetry node.", variants:["Kit","Carrier only"]},
  {sku:"LAB-DIN-03", name:"PETG DIN-Rail Mount Pack", category:"3D Printed Parts", price:790, stock:5, art:"gripper", description:"Pair of printed rail clips with M3 inserts for a lightweight electronics enclosure.", variants:["Graphite PETG","Natural PETG"]},
  {sku:"LAB-CAD-04", name:"Parametric Enclosure CAD Bundle", category:"Digital Files / STL", price:990, stock:0, digital:true, art:"gripper", description:"Editable enclosure dimensions, lid variants and printable fit coupon.", variants:["STEP + STL"]},
  {sku:"LAB-DRY-06", name:"Filament Dry-Box Controller Kit", category:"Enclosures", price:3290, stock:4, art:"dryer", description:"Low-voltage controller enclosure and sensor wiring kit; heater excluded.", variants:["Enclosure kit","Enclosure + carrier"]},
  {sku:"LAB-SOLD-02", name:"Soldering Practice Board", category:"PCBs & Kits", price:590, stock:24, art:"load", description:"Through-hole resistor and LED practice board with labeled test points.", variants:["Bare PCB","Component kit"]},
  {sku:"LAB-FIT-05", name:"M3 Fit Coupon Files", category:"Digital Files / STL", price:390, stock:0, digital:true, art:"gripper", description:"Small bore and clearance test models for PETG or PLA calibration.", variants:["STL + SCAD"]}
].map(p=>({...p,variantPrices:({
  "LAB-MDRV-21":{"Bare PCB":690,"Assembly kit":1890,"Assembled":3490},
  "LAB-SENS-01":{"Kit":2490,"Carrier only":990},
  "LAB-DRY-06":{"Enclosure kit":3290,"Enclosure + carrier":4290},
  "LAB-SOLD-02":{"Bare PCB":590,"Component kit":990}
})[p.sku]||{}}));
export const settingsDefault={announcement:"Motor driver PCB · REV 1.2 — inspect the build", announcementOn:true, availability:"Open to hardware collaborations"};
