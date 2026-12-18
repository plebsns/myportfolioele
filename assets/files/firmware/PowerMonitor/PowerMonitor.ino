// ESP32 + INA219 at 0x40. Shunt value must match the installed board.
#include <Wire.h>
constexpr uint8_t INA=0x40;
constexpr float SHUNT_OHMS=0.1f;
bool readRegister(uint8_t reg,uint16_t &value) {
  Wire.beginTransmission(INA); Wire.write(reg);
  if(Wire.endTransmission(false)!=0 || Wire.requestFrom(INA,(uint8_t)2)!=2) return false;
  value=((uint16_t)Wire.read()<<8)|Wire.read(); return true;
}
void setup() { Serial.begin(115200); Wire.begin(21,22); }
void loop() {
  uint16_t shunt=0,bus=0;
  if(readRegister(0x01,shunt) && readRegister(0x02,bus)) {
    float volts=((bus>>3)*0.004f);
    float amps=((int16_t)shunt)*0.00001f/SHUNT_OHMS;
    Serial.printf("bus=%.3f V current=%.3f A power=%.3f W\n",volts,amps,volts*amps);
  } else Serial.println("INA219 read failed");
  delay(250);
}
