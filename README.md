# plebsns // LAB

A static, warm engineering portfolio with a separate maker shop and local demo administration. The landing page follows the work from the lab console through builds, news, tutorials, downloads, references, equipment and inquiries.

## Run

Use Node.js 20 or newer. Run **npm start**, then open http://127.0.0.1:8080. No install or build step is required. You can also run **python -m http.server 8080** from the repository root.

Run **npm test** for the JavaScript checks. Run **python scripts/validate-workshop.py** to check the STL mesh, archives and CSV files.

## Real workshop files

- **assets/files/mount.stl** is an ASCII mesh of a 30 × 20 × 7 mm slotted mount. **mount.scad** is its parametric OpenSCAD source. **mount.step** is a faceted solid representation.
- **assets/files/firmware/RoverBench/** contains the ESP32 Arduino sketch, control.cpp and control.h. The ZIP preserves the sketch folder structure. Other folders contain standalone ESP32 examples for CAN, current monitoring, environmental control, a servo, voltage monitoring and temperature control.
- **assets/files/** contains per-project BOM CSV files, the rover pin map, a schematic checklist, PDF documents and an illustrative LED-board Gerber archive.

Open RoverBench.ino in Arduino IDE with the Arduino-ESP32 3.x core. Keep control.cpp and control.h in the same folder. Set the serial monitor to 115200 baud. Check the pin map, encoder counts and direction with motor power disconnected. Send ARM, then RPM 40, and STOP to disarm. Use a suitable motor driver, independent hardware enable interlock and current protection. Tune gains on a restrained fixture. The CAN example requires a 3.3V-compatible transceiver and termination at both ends.

The controller can be tested on a desktop with a C++17 compiler using **g++ -std=c++17 assets/files/firmware/RoverBench/control.cpp test/control-test.cpp -o control-test**, then run the resulting executable. Hardware sketches require the ESP32 board core and appropriate hardware for target validation.

Regenerate BOM CSVs with **node scripts/generate-workshop-files.js** and the firmware archive with **python scripts/package-firmware.py**. The sample PDF, Gerber and mesh generator is **scripts/generate-samples.py**. Review all CAD and PCB dimensions before fabrication.

## Customize

- **src/data.js** contains profile, projects, equipment and bench entries.
- **src/platform-data.js** contains tutorials and shop inventory. Prices are EUR cents.
- **src/workshop-resources.js** contains file releases, news, references, materials and sample activity.
- **src/workspace-data.js** contains console notes and FAQs.
- **src/platform.css** and **src/workbench-plus.css** extend the theme tokens in **src/cozy.css**.

Use the shield button for the local demo dashboard. Project, tutorial, inventory and settings edits persist in the current browser. The full-record editor accepts JSON for technical fields. Project records can include a sources array of filename and relative path pairs. Reset demo data to restore the seed records.

The shop, checkout, orders and inquiries are local demonstrations. No payment is collected, no shipment is created and no email is sent. The profile uses a reserved example email until a real contact address is supplied. A public service needs authenticated administration, a server and delivery/payment integrations. The activity graph and build histories are illustrative.

Three chaptered MP4 walkthroughs are bundled in **assets/files/**. They use illustrated system diagrams. The optional **scripts/render-walkthrough.cpp** generator uses Windows Media Foundation and MinGW-w64. Update the walkthrough paths and chapter times in **src/workshop-resources.js** to use recorded footage.

## Deploy

Publish the repository root to GitHub Pages from main, or import it into Netlify or Vercel with no build command. Hash routes work on static hosting. Update the social metadata in **index.html** for your deployment domain.
