#pragma once
#include <stdint.h>

class RoverControl {
public:
  void arm(bool sensorOK);
  void stop();
  void setTarget(float rpm);
  uint8_t update(int32_t count,uint32_t elapsedMs,float countsPerRev,bool sensorOK);
  bool running() const { return state_==State::Running; }
  float rpm() const { return rpm_; }
  const char* stateName() const;
private:
  enum class State { Disarmed, Running, Fault };
  State state_=State::Disarmed;
  float target_=0, integral_=0, previous_=0, rpm_=0;
  int32_t lastCount_=0;
  bool haveCount_=false;
};
