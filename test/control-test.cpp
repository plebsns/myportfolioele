#include "../assets/files/firmware/RoverBench/control.h"
#include <cassert>
int main() {
  RoverControl c;
  assert(!c.running());
  c.arm(false); assert(!c.running());
  c.arm(true); assert(c.running());
  c.setTarget(40);
  assert(c.update(0,50,360,true)==0);
  assert(c.update(3,50,360,true)>0);
  assert(c.rpm()>9 && c.rpm()<11);
  assert(c.update(4,300,360,true)==0);
  assert(!c.running());
  c.arm(true); c.stop(); assert(!c.running());
}
