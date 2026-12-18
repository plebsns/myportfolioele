# Rover bench pinout

The RoverBench sketch targets an ESP32 DevKit with 3.3V logic.

| Signal | GPIO | Direction | Notes |
| --- | --- | --- | --- |
| PWM | 25 | Output | Motor driver input |
| Direction | 26 | Output | Forward direction |
| Enable | 27 | Output | Active high; fit an external pulldown |
| Encoder A | 32 | Input | Rising-edge interrupt |
| Encoder B | 33 | Input | Direction sample |
| I2C SDA | 21 | Bidirectional | Pull up to 3.3V |
| I2C SCL | 22 | Output | Pull up to 3.3V |

Disconnect motor power while checking the pin map. Confirm the encoder voltage and
counts per wheel revolution. The MPU6050 address is 0x68.

Open the RoverBench folder in Arduino IDE with the ESP32 Arduino 3.x core.
Keep control.cpp and control.h beside RoverBench.ino. Open the serial monitor
at 115200 baud. ARM enables the controller after a successful IMU read, RPM sets
the forward target, and STOP disarms it. Tune gains with the wheel restrained.
An independent hardware enable interlock and suitable motor protection are required.
