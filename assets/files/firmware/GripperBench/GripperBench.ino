// ESP32 Arduino 3.x, hobby servo signal on GPIO18. Power servo from a rated supply.
// Calibrate pulse limits with the linkage unloaded before attaching the gripper.
#include <Arduino.h>
constexpr int SERVO_PIN=18, CHANNEL=0;
constexpr int MIN_US=1000, MAX_US=2000;
int angle=90, target=90;
void writeAngle(int degrees) {
  const int pulse=map(constrain(degrees,0,180),0,180,MIN_US,MAX_US);
  // 50 Hz, 14-bit PWM. Duty is the pulse width divided by 20 ms.
  ledcWriteChannel(CHANNEL,(pulse*16383L)/20000L);
}
void setup() {
  Serial.begin(115200);
  ledcAttachChannel(SERVO_PIN,50,14,CHANNEL);
  writeAngle(angle);
  Serial.println("Enter angle 0..180 followed by newline");
}
void loop() {
  static uint32_t last=0;
  if(Serial.available()) {
    int value=Serial.parseInt();
    target=constrain(value,0,180);
    while(Serial.available()) Serial.read();
  }
  if(millis()-last>=20) {
    last=millis();
    if(angle<target) angle++; else if(angle>target) angle--;
    writeAngle(angle);
  }
}
