/*
 * Smart Parking System - ESP32 Firmware
 * 
 * This firmware connects an ESP32 to the Smart Parking Dashboard via WebSocket.
 * It reads sensor data from an Arduino Mega and transmits it to the web dashboard.
 * 
 * Requirements:
 * - ESP32 Development Board
 * - Arduino Mega (running the provided parking system code)
 * - WiFi connection
 * - WebSocket library for ESP32
 * 
 * Installation:
 * 1. Install ESP32 board support in Arduino IDE
 * 2. Install WebSocketsClient library: https://github.com/Links2004/arduinoWebsockets
 * 3. Update WiFi credentials and server URL below
 * 4. Upload to ESP32
 */

#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>
#include <HardwareSerial.h>

// ===== WiFi Configuration =====
const char* ssid = "YOUR_SSID";
const char* password = "YOUR_PASSWORD";

// ===== Server Configuration =====
const char* serverHost = "your-domain.manus.space"; // Replace with your Manus domain
const int serverPort = 443; // HTTPS/WSS port
const char* serverPath = "/api/ws";

// ===== Serial Communication =====
HardwareSerial megaSerial(1); // UART1 on ESP32
const int RX_PIN = 16;
const int TX_PIN = 17;
const int BAUD_RATE = 9600;

// ===== WebSocket Client =====
WebSocketsClient webSocket;
bool isConnected = false;

// ===== Timing =====
unsigned long lastDataSend = 0;
const unsigned long DATA_SEND_INTERVAL = 1000; // Send data every 1 second

// ===== LED Indicator =====
const int LED_PIN = 2;

void setup() {
  Serial.begin(115200);
  delay(100);
  
  Serial.println("\n\nSmart Parking System - ESP32 Firmware");
  Serial.println("=====================================");
  
  // Initialize LED
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  
  // Initialize serial communication with Arduino Mega
  megaSerial.begin(BAUD_RATE, SERIAL_8N1, RX_PIN, TX_PIN);
  Serial.println("Serial communication initialized");
  
  // Connect to WiFi
  connectToWiFi();
  
  // Setup WebSocket
  setupWebSocket();
}

void loop() {
  // Handle WebSocket events
  webSocket.loop();
  
  // Send parking data periodically
  if (millis() - lastDataSend >= DATA_SEND_INTERVAL) {
    sendParkingData();
    lastDataSend = millis();
  }
  
  // Read data from Arduino Mega
  readMegaData();
  
  delay(10);
}

// ===== WiFi Connection =====
void connectToWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected!");
    Serial.print("IP address: ");
    Serial.println(WiFi.localIP());
    digitalWrite(LED_PIN, HIGH);
  } else {
    Serial.println("\nFailed to connect to WiFi");
    digitalWrite(LED_PIN, LOW);
  }
}

// ===== WebSocket Setup =====
void setupWebSocket() {
  // Setup WebSocket with SSL
  webSocket.beginSSL(serverHost, serverPort, serverPath);
  
  // Set event handlers
  webSocket.onEvent(webSocketEvent);
  
  // Try to connect
  webSocket.setReconnectInterval(5000); // Reconnect every 5 seconds if disconnected
  
  Serial.println("WebSocket client initialized");
}

// ===== WebSocket Event Handler =====
void webSocketEvent(WStype_t type, uint8_t * payload, size_t length) {
  switch(type) {
    case WStype_DISCONNECTED:
      Serial.println("[WebSocket] Disconnected");
      isConnected = false;
      digitalWrite(LED_PIN, LOW);
      break;
      
    case WStype_CONNECTED:
      Serial.println("[WebSocket] Connected");
      isConnected = true;
      digitalWrite(LED_PIN, HIGH);
      
      // Send welcome message
      webSocket.sendTXT("HELLO=ESP32");
      break;
      
    case WStype_TEXT:
      {
        String message = String((char *)payload);
        Serial.print("[WebSocket] Received: ");
        Serial.println(message);
        
        // Parse and handle commands from server
        handleServerCommand(message);
      }
      break;
      
    case WStype_BIN:
      Serial.println("[WebSocket] Binary data received");
      break;
      
    case WStype_PING:
      Serial.println("[WebSocket] Ping received");
      break;
      
    case WStype_PONG:
      Serial.println("[WebSocket] Pong received");
      break;
      
    case WStype_ERROR:
      Serial.println("[WebSocket] Error");
      break;
  }
}

// ===== Send Parking Data =====
void sendParkingData() {
  if (!isConnected) {
    return;
  }
  
  // Read latest data from buffer
  String parkingData = getParkingDataFromMega();
  
  if (parkingData.length() > 0) {
    webSocket.sendTXT(parkingData);
    Serial.print("[ESP32] Sent: ");
    Serial.println(parkingData);
  }
}

// ===== Read Data from Arduino Mega =====
String megaDataBuffer = "";

void readMegaData() {
  while (megaSerial.available()) {
    char c = megaSerial.read();
    
    if (c == '\n') {
      // Complete message received
      if (megaDataBuffer.length() > 0) {
        Serial.print("[Mega] Received: ");
        Serial.println(megaDataBuffer);
      }
      megaDataBuffer = "";
    } else if (c != '\r') {
      megaDataBuffer += c;
    }
  }
}

// ===== Get Parking Data from Buffer =====
String getParkingDataFromMega() {
  if (megaDataBuffer.length() > 0) {
    return megaDataBuffer;
  }
  return "";
}

// ===== Handle Server Commands =====
void handleServerCommand(String command) {
  // Parse JSON command from server
  StaticJsonDocument<256> doc;
  DeserializationError error = deserializeJson(doc, command);
  
  if (error) {
    Serial.print("JSON parse error: ");
    Serial.println(error.c_str());
    return;
  }
  
  String type = doc["type"] | "";
  
  if (type == "gate_control") {
    String action = doc["action"] | "";
    Serial.print("Gate control: ");
    Serial.println(action);
    // Send command to Arduino Mega if needed
    sendCommandToMega("GATE:" + action);
  }
  else if (type == "barrier_control") {
    int slot = doc["slot"] | 0;
    String action = doc["action"] | "";
    Serial.print("Barrier control - Slot: ");
    Serial.print(slot);
    Serial.print(", Action: ");
    Serial.println(action);
    // Send command to Arduino Mega if needed
    sendCommandToMega("BARRIER:" + String(slot) + ":" + action);
  }
  else if (type == "system_reset") {
    Serial.println("System reset command received");
    sendCommandToMega("RESET");
  }
}

// ===== Send Command to Arduino Mega =====
void sendCommandToMega(String command) {
  megaSerial.println(command);
  Serial.print("[ESP32->Mega] Sent: ");
  Serial.println(command);
}

/*
 * ===== INTEGRATION NOTES =====
 * 
 * 1. Arduino Mega Configuration:
 *    - Connect TX pin of Mega to RX pin (GPIO16) of ESP32
 *    - Connect RX pin of Mega to TX pin (GPIO17) of ESP32
 *    - Connect GND of Mega to GND of ESP32
 *    - Use a voltage divider (5V Mega -> 3.3V ESP32) on the RX line
 * 
 * 2. Data Format from Mega:
 *    The Mega sends data in this format (one line per update):
 *    SLOTS=3,P1=0,P2=0,P3=0,CUR=1
 *    
 *    Where:
 *    - SLOTS: Number of free parking slots (0-3)
 *    - P1: Slot 1 occupancy (0=free, 1=occupied)
 *    - P2: Slot 2 occupancy (0=free, 1=occupied)
 *    - P3: Slot 3 occupancy (0=free, 1=occupied)
 *    - CUR: Curtain status (0=open, 1=closed)
 * 
 * 3. WiFi Setup:
 *    - Update ssid and password with your WiFi credentials
 *    - Update serverHost with your Manus domain
 *    - The ESP32 will automatically reconnect if WiFi is lost
 * 
 * 4. LED Indicator:
 *    - LED on GPIO2 will light up when WebSocket is connected
 *    - LED will turn off when disconnected
 * 
 * 5. Serial Debugging:
 *    - Connect to ESP32 via USB at 115200 baud to see debug messages
 *    - All events are logged to the serial monitor
 * 
 * 6. Troubleshooting:
 *    - If WebSocket won't connect, check:
 *      * WiFi connection is working
 *      * Server host and port are correct
 *      * SSL certificate is valid
 *    - If data isn't received from Mega:
 *      * Check serial connection and baud rate
 *      * Verify Mega is sending data correctly
 *      * Check voltage divider on RX line
 */
