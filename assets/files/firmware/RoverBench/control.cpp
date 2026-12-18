#include "control.h"
#include <math.h>

static float bound(float x,float low,float high) {
  return x<low ? low : (x>high ? high : x);
}
void RoverControl::arm(bool sensorOK) {
  if(!sensorOK) { state_=State::Fault; return; }
  integral_=0; previous_=0; haveCount_=false; target_=0;
  state_=State::Running;
}
void RoverControl::stop() {
  state_=State::Disarmed; target_=0; integral_=0; previous_=0; haveCount_=false;
}
void RoverControl::setTarget(float rpm) {
  if(running() && isfinite(rpm)) target_=bound(rpm,0,120);
}
uint8_t RoverControl::update(int32_t count,uint32_t elapsedMs,float countsPerRev,bool sensorOK) {
  if(!sensorOK || elapsedMs==0 || elapsedMs>250 || countsPerRev<=0) {
    state_=State::Fault; integral_=0; haveCount_=false; return 0;
  }
  if(!haveCount_) { lastCount_=count; haveCount_=true; return 0; }
  const int32_t delta=count-lastCount_; lastCount_=count;
  const float dt=elapsedMs*0.001f;
  rpm_=delta*60.0f/(countsPerRev*dt);
  if(!running() || target_<=0) { integral_=0; previous_=0; return 0; }
  // Starting gains for a restrained bench test. Tune on the actual motor.
  constexpr float kp=1.5f, ki=0.8f, kd=0.01f;
  const float error=target_-rpm_;
  const float derivative=(error-previous_)/dt;
  const float candidate=bound(integral_+error*dt,-80,80);
  const float raw=kp*error+ki*candidate+kd*derivative;
  // Conditional integration prevents windup at the output limits.
  if((raw>=0 && raw<=255) || (raw>255 && error<0) || (raw<0 && error>0)) integral_=candidate;
  previous_=error;
  return static_cast<uint8_t>(bound(kp*error+ki*integral_+kd*derivative,0,255));
}
const char* RoverControl::stateName() const {
  switch(state_) {
    case State::Running: return "running";
    case State::Fault: return "fault";
    default: return "disarmed";
  }
}
