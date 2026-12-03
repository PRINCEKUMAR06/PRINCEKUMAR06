# STEP / GRID — Footstep Energy IoT

Piezoelectric footstep energy harvesting demonstrator with a cloud dashboard and ESP32 telemetry.

## What works
- Node.js web server serves the responsive dashboard and telemetry API.
- The Simulate a footstep button sends a request to the running server and updates step count, capacitor voltage, stored-energy estimate and chart.
- ESP32 firmware reads a protected step signal and capacitor voltage, then posts telemetry to the deployed service.
- The UI distinguishes DEMO values from HARDWARE values.

Demo values are synthetic test inputs, not physical energy measurements.

## Run locally
Requires Node.js 18 or newer; no npm dependencies are needed.
\`\`\`sh
node server.js
\`\`\`
Open http://localhost:10000. Run node --test test/smoke.test.js to test the API.

## API
- GET /health — health check
- GET /api/state — latest state and recent points
- POST /api/demo/step — add one synthetic demo event (20 mJ by default)
- POST /api/demo/reset — reset the demo
- POST /api/telemetry — hardware telemetry, authenticated with DEVICE_TOKEN

Example hardware JSON:
\`\`\`json
{"stepCount":18,"capacitorVoltageV":1.42,"deviceId":"STEP-GRID-ESP32-01"}
\`\`\`
The API estimates energy currently stored in the capacitor using E = 0.5 × C × V². This is not cumulative harvested energy if the LED is drawing power. Cumulative energy measurement requires current sensing and power integration.

## Render deployment
Create a Node Web Service from this repository and branch footstep-energy-cloud:
- Runtime: Node
- Build command: node --version
- Start command: node projects/step-grid/server.js
- Region: Singapore
- Plan: Free prototype
- Health check path: /health

Set DEVICE_TOKEN to a long private random value in the service environment. Do not commit it. Set the same token in your local firmware sketch. Optional environment variables: CAPACITOR_F=1.0 and DEMO_STEP_ENERGY_MJ=20.

The service keeps telemetry history in memory; it resets on restart/redeploy. Free services may sleep during inactivity. Use a persistent database before relying on historical reporting.

## Hardware bill of materials
- ESP32 DevKit (classic ESP32)
- 8–12 piezo discs, around 27–35 mm
- Rated full-wave bridge rectifier(s)
- 470–1000 µF, 25 V filter capacitor
- 5.5 V-rated supercapacitor (e.g. 1 F)
- Over-voltage clamp or piezo harvesting power-management stage
- DC-DC boost/regulator, low-current LED and series resistor
- Two 100 kΩ divider resistors
- Protected step comparator/input
- Rigid plates, compliant spacers, enclosure and insulated wiring

Full build notes and safety guidance: public/hardware.html.
Firmware: firmware/esp32/footstep_esp32.ino. Install ArduinoJson in Arduino IDE. Configure Wi-Fi, host, device token and real capacitor value before flashing.

## Safety
Never connect raw piezo discs directly to ESP32 pins. Piezo elements can generate high-voltage spikes. Use suitably rated rectification, voltage clamping and input protection; confirm all voltages with a multimeter. Keep the ESP32 powered separately by USB during tests. Mechanical stops and compliant pads must prevent the top plate from crushing piezo ceramics. Do not connect to household mains or a 230 V bulb.

## Reality check
This project demonstrates a low-energy source suitable for a small LED after storage/regulation, not a household bulb or room-lighting system. Actual output depends on transducer, mechanical construction and load.
