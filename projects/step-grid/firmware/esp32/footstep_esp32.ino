/*
 STEP / GRID — ESP32 telemetry firmware
 GPIO27: active-HIGH output from a protected step comparator (3.3V safe).
 GPIO35: midpoint of equal 100k/100k supercapacitor voltage divider.
 Install ArduinoJson with Arduino IDE Library Manager.

 IMPORTANT: Never connect a raw piezo disc to an ESP32 GPIO/ADC pin.
 Use a protected comparator for step input and verify ADC voltage first.
*/
#include <WiFi.h>
#include <HTTPClient.h>
#include <WiFiClientSecure.h>
#include <ArduinoJson.h>

const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* CLOUD_HOST = "YOUR_CLOUD_HOST"; // e.g. step-grid-footstep-energy.onrender.com
const char* DEVICE_TOKEN = "SET_THE_SAME_PRIVATE_TOKEN_ON_YOUR_HOST";

/*
 Paste the trusted root CA certificate (PEM format) used by your hosting
 service here before flashing. Do not use setInsecure() in a deployed device.
*/
static const char ROOT_CA_PEM[] PROGMEM = R"EOF(
-----BEGIN CERTIFICATE-----
PASTE_TRUSTED_ROOT_CA_CERTIFICATE_HERE
-----END CERTIFICATE-----
)EOF";

const int STEP_PIN = 27, CAP_ADC_PIN = 35;
const float DIVIDER_RATIO = 2.0f, CAPACITOR_F = 1.0f, ADC_REFERENCE_V = 3.3f;
const unsigned long SEND_MS = 5000, DEBOUNCE_MS = 250;
unsigned long lastSend = 0, lastStep = 0;
uint32_t stepCount = 0;
int previousState = LOW;

float readCapVoltage() {
  uint32_t sum = 0;
  for (int i=0; i<20; i++) { sum += analogRead(CAP_ADC_PIN); delay(2); }
  return ((sum / 20.0f) / 4095.0f) * ADC_REFERENCE_V * DIVIDER_RATIO;
}

void connectWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis()-start < 20000) delay(400);
}

void postTelemetry(float voltage) {
  if (WiFi.status()!=WL_CONNECTED) connectWiFi();
  if (WiFi.status()!=WL_CONNECTED) return;

  WiFiClientSecure client;
  client.setCACert(ROOT_CA_PEM); // HTTPS certificate validation enabled
  HTTPClient http;
  String url = String("https://") + CLOUD_HOST + "/api/telemetry";
  if (!http.begin(client,url)) return;

  StaticJsonDocument<200> doc;
  doc["stepCount"] = stepCount;
  doc["capacitorVoltageV"] = voltage;
  doc["deviceId"] = "STEP-GRID-ESP32-01";
  String payload;
  serializeJson(doc,payload);

  http.addHeader("Content-Type","application/json");
  http.addHeader("Authorization",String("Bearer ")+DEVICE_TOKEN);
  Serial.printf("Telemetry HTTP %d\n",http.POST(payload));
  http.end();
}

void setup() {
  Serial.begin(115200);
  pinMode(STEP_PIN,INPUT_PULLDOWN); // comparator output must be 3.3V-safe
  analogReadResolution(12);
  analogSetPinAttenuation(CAP_ADC_PIN,ADC_11db);
  connectWiFi();
  Serial.println("STEP / GRID telemetry started");
}

void loop() {
  int current = digitalRead(STEP_PIN);
  unsigned long now = millis();
  if(current==HIGH && previousState==LOW && now-lastStep>=DEBOUNCE_MS) {
    stepCount++;
    lastStep=now;
  }
  previousState=current;

  if(now-lastSend>=SEND_MS) {
    float v=readCapVoltage();
    Serial.printf("Steps=%lu Vcap=%.3fV Stored=%.5fJ\n",
      (unsigned long)stepCount,v,0.5f*CAPACITOR_F*v*v);
    postTelemetry(v);
    lastSend=now;
  }
  delay(5);
}
