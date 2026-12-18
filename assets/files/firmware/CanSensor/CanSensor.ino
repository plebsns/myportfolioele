// ESP32 + 3.3V-compatible CAN transceiver. Terminate both bus ends with 120 ohms.
// Arduino-ESP32 3.x, using the ESP-IDF TWAI driver bundled with the core.
#include <Arduino.h>
#include "driver/twai.h"
constexpr int CAN_TX=5, CAN_RX=4, SENSOR_PIN=34;
constexpr uint32_t PERIOD_MS=100;
bool busReady=false;
uint32_t lastSend=0;
void setup() {
  Serial.begin(115200);
  pinMode(SENSOR_PIN,INPUT);
  twai_general_config_t general=TWAI_GENERAL_CONFIG_DEFAULT((gpio_num_t)CAN_TX,(gpio_num_t)CAN_RX,TWAI_MODE_NORMAL);
  twai_timing_config_t timing=TWAI_TIMING_CONFIG_500KBITS();
  twai_filter_config_t filter=TWAI_FILTER_CONFIG_ACCEPT_ALL();
  if(twai_driver_install(&general,&timing,&filter)==ESP_OK) {
    busReady=twai_start()==ESP_OK;
    if(!busReady) twai_driver_uninstall();
  }
  Serial.println(busReady ? "CAN ready at 500 kbit/s" : "CAN initialization failed");
}
void loop() {
  if(!busReady) { delay(1000); return; }
  twai_message_t received={};
  while(twai_receive(&received,0)==ESP_OK) {
    Serial.printf("RX id=%03lx len=%u\n",(unsigned long)received.identifier,received.data_length_code);
  }
  const uint32_t now=millis();
  if(now-lastSend>=PERIOD_MS) {
    lastSend=now;
    const uint16_t sample=analogRead(SENSOR_PIN);
    twai_message_t frame={};
    frame.identifier=0x321; frame.data_length_code=2;
    frame.data[0]=sample>>8; frame.data[1]=sample&0xff;
    if(twai_transmit(&frame,0)!=ESP_OK) Serial.println("TX queue busy or bus fault");
    twai_status_info_t status={};
    if(twai_get_status_info(&status)==ESP_OK && status.state==TWAI_STATE_BUS_OFF) {
      Serial.println("Bus off: inspect wiring and restart after correction");
      busReady=false;
    }
  }
  delay(1);
}
