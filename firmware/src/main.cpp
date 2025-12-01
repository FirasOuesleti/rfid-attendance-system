#include <Arduino.h>
#include <SPI.h>
#include <MFRC522.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// SPI pins
#define SS_PIN   5   // SDA
#define RST_PIN  22

MFRC522 rfid(SS_PIN, RST_PIN);

const char* WIFI_SSID     = "HexaByte";
const char* WIFI_PASSWORD = "mariem2025";

// Backend API
const char* API_URL        = "http://192.168.1.4:3000/api/attendance/mark";
const char* DEVICE_ID      = "room-B1-reader-1";
const char* DEVICE_API_KEY = "SUPER_SECRET_DEVICE_KEY";

String lastUid = "";
unsigned long lastScanMs = 0;
const unsigned long DEBOUNCE_MS = 5000;

void connectWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int retry = 0;
  while (WiFi.status() != WL_CONNECTED && retry < 30) {
    delay(500);
    Serial.print(".");
    retry++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected.");
    Serial.print("IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nWiFi connection failed.");
  }
}

String uidToHex(MFRC522::Uid *uid) {
  String uidStr = "";
  for (byte i = 0; i < uid->size; i++) {
    if (uid->uidByte[i] < 0x10) uidStr += "0";
    uidStr += String(uid->uidByte[i], HEX);
    if (i < uid->size - 1) uidStr += ":";
  }
  uidStr.toUpperCase();
  return uidStr;
}

bool sendAttendance(String uidHex) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi not connected, reconnecting...");
    connectWiFi();
    if (WiFi.status() != WL_CONNECTED) {
      Serial.println("Still not connected, skipping send.");
      return false;
    }
  }

  HTTPClient http;
  http.begin(API_URL);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("x-api-key", DEVICE_API_KEY);

  StaticJsonDocument<256> doc;
  doc["rfidUid"] = uidHex;
  doc["deviceId"] = DEVICE_ID;
  // Pour MVP, on peut hardcoder temporairement un courseId
  doc["courseId"] = 1; // à changer plus tard

  String body;
  serializeJson(doc, body);

  Serial.print("Sending POST: ");
  Serial.println(body);

  int httpCode = http.POST(body);
  if (httpCode > 0) {
    Serial.printf("HTTP Response code: %d\n", httpCode);
    String payload = http.getString();
    Serial.println("Response: " + payload);
  } else {
    Serial.printf("HTTP request failed: %s\n", http.errorToString(httpCode).c_str());
  }

  http.end();
  return httpCode >= 200 && httpCode < 300;
}

void setup() {
  Serial.begin(115200);
  SPI.begin();

  rfid.PCD_Init();
  Serial.println("RFID reader initialized.");

  connectWiFi();
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) {
    delay(50);
    return;
  }

  String uidHex = uidToHex(&rfid.uid);
  Serial.print("Card detected, UID: ");
  Serial.println(uidHex);

  unsigned long now = millis();
  if (uidHex == lastUid && (now - lastScanMs) < DEBOUNCE_MS) {
    Serial.println("Duplicate scan ignored.");
    rfid.PICC_HaltA();
    rfid.PCD_StopCrypto1();
    return;
  }

  if (sendAttendance(uidHex)) {
    lastUid = uidHex;
    lastScanMs = now;
  } else {
    Serial.println("Failed to send attendance (TODO: offline queue).");
  }

  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
}
