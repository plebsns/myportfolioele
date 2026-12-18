// ESP32 + SHT31 at 0x44. Relay output defaults off on sensor failure.
#include <Wire.h>
constexpr uint8_t SENSOR=0x44;
constexpr int RELAY=27;
bool readTemperature(float &temp) {
  Wire.beginTransmission(SENSOR); Wire.write(0x24); Wire.write(0x00);
  if(Wire.endTransmission()!=0) return false;
  delay(20);
  if(Wire.requestFrom(SENSOR,(uint8_t)6)!=6) return false;
  uint16_t raw=((uint16_t)Wire.read()<<8)|Wire.read();
  uint8_t crc=Wire.read(); Wire.read(); Wire.read(); Wire.read();
  uint8_t check=0xff;
  for(int i=1;i>=0;i--) {
    check^=(raw>>(8*i))&0xff;
    for(int b=0;b<8;b++) check=(check&0x80)?(check<<1)^0x31:check<<1;
  }
  if(check!=crc) return false;
  temp=-45.0f+175.0f*raw/65535.0f; return true;
}
void setup() { pinMode(RELAY,OUTPUT); digitalWrite(RELAY,LOW); Serial.begin(115200); Wire.begin(21,22); }
void loop() {
  static bool cooling=false;
  float t=0;
  if(!readTemperature(t)) { cooling=false; digitalWrite(RELAY,LOW); Serial.println("Sensor fault"); }
  else {
    if(t>30) cooling=true;
    if(t<28) cooling=false;
    digitalWrite(RELAY,cooling?HIGH:LOW);
    Serial.printf("temperature=%.2f relay=%d\n",t,cooling);
  }
  delay(1000);
}
