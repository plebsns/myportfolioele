// ESP32 low-voltage load monitor. This example measures; it does not drive a load.
// Scale ADC input with a suitable divider. Never exceed the board's ADC limits.
constexpr int VOLT_PIN=34, TEMP_PIN=35;
constexpr float DIVIDER=4.0f;
void setup() { Serial.begin(115200); analogSetPinAttenuation(VOLT_PIN,ADC_11db); }
void loop() {
  uint32_t sum=0;
  for(int i=0;i<16;i++) { sum+=analogReadMilliVolts(VOLT_PIN); delay(2); }
  const float inputV=(sum/16.0f)*DIVIDER/1000.0f;
  const int tempRaw=analogRead(TEMP_PIN);
  Serial.printf("input=%.3f V temp_adc=%d\n",inputV,tempRaw);
  delay(250);
}
