# Smart Parking System - ESP32 Integration Guide

## Overview

This guide explains how to integrate your Arduino Mega parking system with the Smart Parking Dashboard using an ESP32 microcontroller as a bridge. The ESP32 reads sensor data from the Mega and transmits it to the web dashboard in real-time via WebSocket.

## Hardware Setup

### Components Required

- **ESP32 Development Board** (e.g., ESP32-DevKitC)
- **Arduino Mega 2560** (running your parking system code)
- **USB Cable** for ESP32 programming
- **Voltage Divider** (for serial communication safety)
  - 2x resistors (1kΩ and 2kΩ recommended)
  - Breadboard and jumper wires

### Wiring Diagram

```
Arduino Mega          Voltage Divider          ESP32
─────────────────────────────────────────────────────

TX (Pin 1)  ────────────┐
                        ├─── 1kΩ resistor ──── GPIO16 (RX1)
                        │
GND         ────────────┼─── 2kΩ resistor ──── GND
                        │
                        └─── Junction point

RX (Pin 0)  ────────────────────────────────── GPIO17 (TX1)

GND         ────────────────────────────────── GND
```

### Why Voltage Divider?

- Arduino Mega operates at 5V logic levels
- ESP32 operates at 3.3V logic levels
- Direct connection could damage the ESP32
- Voltage divider reduces 5V to ~3.3V safely

## Software Setup

### Step 1: Install ESP32 Board Support

1. Open Arduino IDE
2. Go to **File → Preferences**
3. Add this URL to "Additional Boards Manager URLs":
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
4. Go to **Tools → Board → Boards Manager**
5. Search for "ESP32" and install "esp32 by Espressif Systems"

### Step 2: Install Required Libraries

1. Go to **Sketch → Include Library → Manage Libraries**
2. Install these libraries:
   - **WebSocketsClient** by Markus Sattler
   - **ArduinoJson** by Benoit Blanchon

### Step 3: Configure ESP32 Firmware

Edit `ESP32_FIRMWARE.ino` with your settings:

```cpp
// WiFi Configuration
const char* ssid = "YOUR_SSID";                    // Your WiFi network name
const char* password = "YOUR_PASSWORD";            // Your WiFi password

// Server Configuration
const char* serverHost = "your-domain.manus.space"; // Your Manus domain
const int serverPort = 443;                         // HTTPS/WSS port
const char* serverPath = "/api/ws";                 // WebSocket path
```

### Step 4: Upload to ESP32

1. Connect ESP32 to computer via USB
2. Select **Tools → Board → ESP32 Dev Module**
3. Select the correct **COM Port**
4. Click **Upload**
5. Open **Serial Monitor** (115200 baud) to see debug messages

## Data Communication Protocol

### Data Format from Arduino Mega

The Mega sends parking data to ESP32 via Serial (UART1):

```
SLOTS=3,P1=0,P2=0,P3=0,CUR=1
```

**Field Definitions:**
- `SLOTS`: Number of free parking slots (0-3)
- `P1`: Slot 1 occupancy (0=free, 1=occupied)
- `P2`: Slot 2 occupancy (0=free, 1=occupied)
- `P3`: Slot 3 occupancy (0=free, 1=occupied)
- `CUR`: Curtain status (0=open, 1=closed)

### Data Flow

```
Arduino Mega
    ↓ (Serial UART)
ESP32
    ↓ (WiFi WebSocket)
Smart Parking Dashboard
    ↓ (tRPC API)
Database
```

### WebSocket Message Format

ESP32 sends the raw Mega data to the dashboard:

```
SLOTS=3,P1=0,P2=0,P3=0,CUR=1
```

Dashboard receives and parses this data, updating the database and UI in real-time.

## Arduino Mega Code Modifications

Your existing Mega code already sends the correct data format. The key line is:

```cpp
Serial1.print("SLOTS=");
Serial1.print(freeSlots);
Serial1.print(",P1=");
Serial1.print(park1Full ? 1 : 0);
Serial1.print(",P2=");
Serial1.print(park2Full ? 1 : 0);
Serial1.print(",P3=");
Serial1.print(park3Full ? 1 : 0);
Serial1.print(",CUR=");
Serial1.println(curtainClosed ? 1 : 0);
```

**Important:** Make sure this code runs on **Serial1** (not Serial0), as Serial0 is used for USB communication.

## Testing the Integration

### Step 1: Verify Serial Communication

1. Open Serial Monitor on ESP32 (115200 baud)
2. Look for messages like:
   ```
   [Mega] Received: SLOTS=3,P1=0,P2=0,P3=0,CUR=1
   ```
3. If no data appears, check:
   - Wiring connections
   - Baud rate (9600 on Mega)
   - Voltage divider resistor values

### Step 2: Verify WiFi Connection

1. Check Serial Monitor for WiFi connection message:
   ```
   Connecting to WiFi: YOUR_SSID
   WiFi connected!
   IP address: 192.168.x.x
   ```
2. If WiFi won't connect:
   - Verify SSID and password
   - Check WiFi signal strength
   - Restart ESP32

### Step 3: Verify WebSocket Connection

1. Check Serial Monitor for WebSocket connection:
   ```
   [WebSocket] Connected
   [ESP32] Sent: SLOTS=3,P1=0,P2=0,P3=0,CUR=1
   ```
2. If WebSocket won't connect:
   - Verify server host is correct
   - Check that the dashboard is running
   - Verify SSL certificate is valid

### Step 4: Verify Dashboard Updates

1. Open the Smart Parking Dashboard in your browser
2. Check that:
   - Connection status shows "Connected"
   - Parking slots update in real-time
   - Available slots counter changes
   - RGB status indicator changes color

## Troubleshooting

### ESP32 Won't Upload

**Problem:** "Failed to connect to ESP32"
- **Solution:** 
  - Hold BOOT button while uploading
  - Try different USB cable
  - Install CH340 drivers if needed

### No Serial Data from Mega

**Problem:** "No data received from Mega"
- **Solution:**
  - Check TX/RX connections are correct
  - Verify baud rate is 9600
  - Check voltage divider resistor values
  - Verify Mega code is running on Serial1

### WiFi Connection Fails

**Problem:** "WiFi won't connect"
- **Solution:**
  - Verify SSID and password
  - Check WiFi signal strength (should be > -70 dBm)
  - Try 2.4GHz WiFi (ESP32 doesn't support 5GHz)
  - Restart ESP32 and router

### WebSocket Connection Fails

**Problem:** "WebSocket won't connect"
- **Solution:**
  - Verify server host is correct (use your Manus domain)
  - Check that dashboard is running
  - Verify SSL certificate is valid
  - Check firewall settings
  - Look at ESP32 serial output for error messages

### Dashboard Shows "Disconnected"

**Problem:** "Dashboard shows ESP32 disconnected"
- **Solution:**
  - Check ESP32 is powered on
  - Verify WiFi connection is active
  - Check WebSocket connection in serial monitor
  - Restart ESP32

## Advanced Configuration

### Custom Serial Pins

To use different pins for serial communication, modify:

```cpp
const int RX_PIN = 16;  // Change to your RX pin
const int TX_PIN = 17;  // Change to your TX pin
megaSerial.begin(BAUD_RATE, SERIAL_8N1, RX_PIN, TX_PIN);
```

### Custom Baud Rate

To change the baud rate (if your Mega uses different rate):

```cpp
const int BAUD_RATE = 115200;  // Change to your baud rate
```

### LED Indicator Pin

To use a different pin for the LED:

```cpp
const int LED_PIN = 2;  // Change to your LED pin
```

## Performance Optimization

### Data Send Interval

The ESP32 sends data every 1 second by default. To change:

```cpp
const unsigned long DATA_SEND_INTERVAL = 1000;  // Change to desired interval (ms)
```

### Reconnection Interval

If WebSocket disconnects, it tries to reconnect every 5 seconds:

```cpp
webSocket.setReconnectInterval(5000);  // Change to desired interval (ms)
```

## Security Considerations

1. **WiFi Security:**
   - Use WPA2/WPA3 encryption
   - Use a strong password
   - Don't hardcode credentials in production

2. **WebSocket Security:**
   - Always use WSS (WebSocket Secure) with SSL
   - Verify SSL certificates
   - Use HTTPS for the dashboard

3. **Data Validation:**
   - Validate all data from Mega before sending
   - Check data format and ranges
   - Log suspicious data

## Production Deployment

1. **Use Environment Variables:**
   - Store WiFi credentials securely
   - Don't hardcode sensitive data

2. **Add Error Handling:**
   - Implement retry logic
   - Log errors for debugging
   - Add watchdog timer

3. **Monitor Performance:**
   - Track connection uptime
   - Monitor data transmission rate
   - Log system events

4. **Regular Updates:**
   - Keep firmware updated
   - Update libraries regularly
   - Monitor security advisories

## Support & Documentation

- **ESP32 Documentation:** https://docs.espressif.com/projects/esp-idf/en/latest/esp32/
- **WebSocketsClient Library:** https://github.com/Links2004/arduinoWebsockets
- **ArduinoJson Library:** https://arduinojson.org/
- **Arduino IDE:** https://www.arduino.cc/en/software

## Frequently Asked Questions

**Q: Can I use a different microcontroller instead of ESP32?**
A: Yes, any microcontroller with WiFi and WebSocket support can work (Arduino MKR WiFi 1010, Teensy 4.1, etc.). Adjust the code accordingly.

**Q: What if my Mega is already connected to WiFi?**
A: If your Mega has WiFi capability, you can skip the ESP32 and connect directly. Modify the Mega code to send WebSocket messages instead of serial data.

**Q: Can I use 5V logic directly without voltage divider?**
A: Not recommended. The ESP32 is 3.3V tolerant and can be damaged by 5V signals. Always use a voltage divider.

**Q: How far can the ESP32 be from the Mega?**
A: Serial communication works best within 10 meters. For longer distances, use RS-485 or fiber optic converters.

**Q: Can multiple Megas connect to one ESP32?**
A: Yes, use multiple serial ports or a multiplexer. Modify the code to handle multiple data streams.

## Next Steps

1. ✅ Set up hardware connections
2. ✅ Install ESP32 board support and libraries
3. ✅ Configure WiFi and server settings
4. ✅ Upload firmware to ESP32
5. ✅ Verify serial communication with Mega
6. ✅ Test WebSocket connection
7. ✅ Monitor dashboard for real-time updates
8. ✅ Deploy to production

Congratulations! Your Smart Parking System is now fully integrated! 🎉
