# [PLACEHOLDER] Firmware and pinout notes

Illustrative ESP32 interface map. Verify the actual board, strapping pins and
peripheral configuration before connecting hardware.

| Signal | Example GPIO | Check |
| --- | --- | --- |
| I2C SDA | GPIO21 | Pull-up voltage and bus rise time |
| I2C SCL | GPIO22 | Clock rate and timeout recovery |
| PWM output | GPIO18 | Driver input level and inactive state |
| Encoder A | GPIO32 | Edge count and direction |
| Encoder B | GPIO33 | Quadrature phase |

## Bring-up checklist

1. Inspect assembly and check for shorts with power disconnected.
2. Apply a current-limited supply and measure each logic rail.
3. Capture bus traffic and confirm the expected addresses.
4. Enable loads only after verifying the fault and shutdown paths.
