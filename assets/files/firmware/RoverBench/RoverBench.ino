// ESP32 DevKit + MPU6050 + a logic-level motor driver and quadrature encoder.
// Arduino-ESP32 3.x. Disconnect motor power while checking the pin map.
#include <Wire.h>
#include "control.h"

constexpr int PWM_PIN=25, DIR_PIN=26, ENABLE_PIN=27;
constexpr int ENC_A=32, ENC_B=33, SDA_PIN=21, SCL_PIN=22;
constexpr uint8_t IMU_ADDR=0x68;
// Rising edges on A per wheel revolution, including gearbox ratio. Calibrate this.
constexpr float COUNTS_PER_REV=360.0f;
portMUX_TYPE encoderMux=portMUX_INITIALIZER_UNLOCKED;
volatile int32_t encoderCount=0;
RoverControl controller;
uint32_t lastTick=0, lastImu=0;
bool imuReady=false;
char command[40];
size_t commandLen=0;

void IRAM_ATTR encoderEdge() {
  const int direction=digitalRead(ENC_B) ? -1 : 1;
  portENTER_CRITICAL_ISR(&encoderMux);
  encoderCount+=direction;
  portEXIT_CRITICAL_ISR(&encoderMux);
}
bool writeRegister(uint8_t reg,uint8_t value) {
  Wire.beginTransmission(IMU_ADDR); Wire.write(reg); Wire.write(value);
  return Wire.endTransmission()==0;
}
bool readImu(float &accelX) {
  Wire.beginTransmission(IMU_ADDR); Wire.write(0x3B);
  if(Wire.endTransmission(false)!=0) return false;
  if(Wire.requestFrom(IMU_ADDR,static_cast<uint8_t>(2))!=2) return false;
  const int16_t raw=static_cast<int16_t>((Wire.read()<<8)|Wire.read());
  accelX=raw/16384.0f; // default +/-2g range
  return true;
}
void executeCommand() {
  command[commandLen]='\0';
  if(strcmp(command,"STOP")==0) controller.stop();
  else if(strcmp(command,"ARM")==0) controller.arm(imuReady && millis()-lastImu<250);
  else if(strncmp(command,"RPM ",4)==0) controller.setTarget(atof(command+4));
  else Serial.println("Commands: ARM | STOP | RPM 40");
  commandLen=0;
}
void setup() {
  pinMode(ENABLE_PIN,OUTPUT); digitalWrite(ENABLE_PIN,LOW);
  pinMode(PWM_PIN,OUTPUT); analogWrite(PWM_PIN,0);
  pinMode(DIR_PIN,OUTPUT); digitalWrite(DIR_PIN,HIGH);
  pinMode(ENC_A,INPUT_PULLUP); pinMode(ENC_B,INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(ENC_A),encoderEdge,RISING);
  Serial.begin(115200);
  Wire.begin(SDA_PIN,SCL_PIN,100000); Wire.setTimeOut(20);
  imuReady=writeRegister(0x6B,0x00); lastImu=millis(); lastTick=millis();
  Serial.println("Disarmed. Commands: ARM | STOP | RPM 40");
}
void loop() {
  while(Serial.available()) {
    char c=static_cast<char>(Serial.read());
    if(c=='\n' || c=='\r') { if(commandLen) executeCommand(); }
    else if(commandLen<sizeof(command)-1) command[commandLen++]=c;
    else { commandLen=0; controller.stop(); }
  }
  const uint32_t now=millis();
  if(now-lastTick<50) return;
  const uint32_t elapsed=now-lastTick; lastTick=now;
  float accelX=0;
  imuReady=readImu(accelX);
  if(imuReady) lastImu=now;
  int32_t count;
  portENTER_CRITICAL(&encoderMux); count=encoderCount; portEXIT_CRITICAL(&encoderMux);
  const uint8_t duty=controller.update(count,elapsed,COUNTS_PER_REV,imuReady && now-lastImu<250);
  analogWrite(PWM_PIN,duty);
  digitalWrite(ENABLE_PIN,controller.running() ? HIGH : LOW);
  Serial.printf("state=%s rpm=%.1f duty=%u ax_g=%.3f\n",controller.stateName(),controller.rpm(),duty,accelX);
}
