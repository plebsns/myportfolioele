// ESP32 + DS18B20 is NOT used here. GPIO34 receives a conditioned 0..3.3V
// temperature signal, 10 mV/degree C. Low-voltage PWM heater only.
// Independent hardware thermal cutoff is required. Output stays off until ARM.
#include <Arduino.h>
constexpr int TEMP_PIN=34, HEAT_PIN=25;
constexpr float SETPOINT=40.0f, CUTOFF=55.0f;
bool armed=false, fault=false;
float integral=0;
uint32_t last=0;
void setup() {
  pinMode(HEAT_PIN,OUTPUT); analogWrite(HEAT_PIN,0); Serial.begin(115200);
  analogSetPinAttenuation(TEMP_PIN,ADC_11db);
  Serial.println("Disarmed. Send ARM or STOP.");
}
void loop() {
  if(Serial.available()) {
    String cmd=Serial.readStringUntil('\n'); cmd.trim();
    if(cmd=="STOP") { armed=false; integral=0; }
    if(cmd=="ARM" && !fault) armed=true;
  }
  uint32_t now=millis(), elapsed=now-last;
  if(elapsed<500) return;
  last=now;
  float volts=analogReadMilliVolts(TEMP_PIN)/1000.0f;
  float temp=volts*100.0f;
  if(volts<0.05f || temp>=CUTOFF || elapsed>2000) { fault=true; armed=false; }
  float duty=0;
  if(armed && !fault) {
    float error=SETPOINT-temp;
    integral=constrain(integral+error*elapsed/1000.0f,-30.0f,30.0f);
    duty=constrain(8.0f*error+0.6f*integral,0.0f,255.0f);
  }
  analogWrite(HEAT_PIN,(int)duty);
  Serial.printf("temp=%.1f duty=%.0f armed=%d fault=%d\n",temp,duty,armed,fault);
}
