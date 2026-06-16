# دليل توصيل ESP32 - نسخة مبسطة 🔌

## المتطلبات

1. **ESP32** - لوحة التطوير
2. **Arduino IDE** - حمّل من: https://www.arduino.cc/en/software
3. **الخادم يعمل** - `npm run dev`

---

## الخطوة 1: تثبيت Arduino IDE

1. حمّل Arduino IDE من: https://www.arduino.cc/en/software
2. ثبّته بالطريقة العادية
3. افتحه

---

## الخطوة 2: إضافة دعم ESP32

1. افتح Arduino IDE
2. اذهب إلى: **File → Preferences**
3. في حقل "Additional Boards Manager URLs"، أضف:
```
https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
```
4. اضغط OK
5. اذهب إلى: **Tools → Board → Boards Manager**
6. ابحث عن "ESP32"
7. اضغط Install

---

## الخطوة 3: تثبيت المكتبات المطلوبة

1. اذهب إلى: **Sketch → Include Library → Manage Libraries**
2. ابحث عن وثبّت:
   - **WebSocketsClient** (بواسطة Markus Sattler)
   - **ArduinoJson** (بواسطة Benoit Blanchon)

---

## الخطوة 4: كود ESP32 المبسط

انسخ هذا الكود في Arduino IDE:

```cpp
#include <WiFi.h>
#include <WebSocketsClient.h>
#include <ArduinoJson.h>

// ===== WiFi Configuration =====
const char* ssid = "YOUR_WIFI_NAME";
const char* password = "YOUR_WIFI_PASSWORD";

// ===== Server Configuration =====
const char* serverHost = "192.168.1.X";  // ضع IP جهازك هنا
const int serverPort = 3000;
const char* serverPath = "/api/ws";

// ===== WebSocket Client =====
WebSocketsClient webSocket;
bool isConnected = false;

// ===== LED Indicator =====
const int LED_PIN = 2;

void setup() {
  Serial.begin(115200);
  delay(100);
  
  Serial.println("\n\nSmart Parking System - ESP32");
  Serial.println("============================");
  
  // Initialize LED
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  
  // Connect to WiFi
  connectToWiFi();
  
  // Setup WebSocket
  setupWebSocket();
}

void loop() {
  webSocket.loop();
  
  // Send parking data every 2 seconds
  static unsigned long lastSend = 0;
  if (millis() - lastSend >= 2000) {
    sendParkingData();
    lastSend = millis();
  }
  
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
  webSocket.begin(serverHost, serverPort, serverPath);
  webSocket.onEvent(webSocketEvent);
  webSocket.setReconnectInterval(5000);
  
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
      Serial.println("[WebSocket] Connected!");
      isConnected = true;
      digitalWrite(LED_PIN, HIGH);
      break;
      
    case WStype_TEXT:
      Serial.print("[WebSocket] Received: ");
      Serial.println((char *)payload);
      break;
      
    case WStype_ERROR:
      Serial.println("[WebSocket] Error");
      break;
  }
}

// ===== Send Parking Data =====
void sendParkingData() {
  if (!isConnected) return;
  
  // إرسال بيانات المواقف
  // غيّر هذه الأرقام حسب حالة المواقف الفعلية
  String data = "SLOTS=3,P1=0,P2=0,P3=0,CUR=1";
  
  webSocket.sendTXT(data);
  Serial.print("[ESP32] Sent: ");
  Serial.println(data);
}
```

---

## الخطوة 5: تعديل البيانات المهمة

### 1. WiFi الخاص بك
```cpp
const char* ssid = "YOUR_WIFI_NAME";        // اسم الشبكة
const char* password = "YOUR_WIFI_PASSWORD"; // كلمة المرور
```

### 2. IP جهازك المحلي
```cpp
const char* serverHost = "192.168.1.X";  // ضع IP جهازك
```

**كيف تجد IP جهازك؟**

**Windows:**
```bash
ipconfig
```
ابحث عن: `IPv4 Address: 192.168.x.x`

**Mac/Linux:**
```bash
ifconfig
```

### 3. بيانات المواقف (اختياري)
```cpp
String data = "SLOTS=3,P1=0,P2=0,P3=0,CUR=1";
// SLOTS = عدد المواقف الفارغة
// P1, P2, P3 = حالة كل موقف (0=فارغ، 1=مشغول)
// CUR = حالة الستار (0=مفتوح، 1=مغلق)
```

---

## الخطوة 6: تحميل الكود على ESP32

1. **وصّل ESP32** بجهازك عبر USB
2. اذهب إلى: **Tools → Board** واختر **ESP32 Dev Module**
3. اذهب إلى: **Tools → Port** واختر المنفذ (COM3 مثلاً)
4. اضغط **Upload** (الزر مع السهم)
5. انتظر حتى ينتهي التحميل

---

## الخطوة 7: اختبر الاتصال

1. افتح **Serial Monitor** (أيقونة العدسة في الأعلى)
2. اختر **115200** من السرعة
3. يجب أن ترى رسائل مثل:
```
Smart Parking System - ESP32
============================
Connecting to WiFi: YOUR_WIFI_NAME
.....
WiFi connected!
IP address: 192.168.1.100
WebSocket client initialized
[WebSocket] Connected!
[ESP32] Sent: SLOTS=3,P1=0,P2=0,P3=0,CUR=1
```

---

## اختبر الواجهة

1. افتح المتصفح: **http://localhost:3000**
2. يجب أن ترى:
   - ✅ Connection Status: **Connected**
   - ✅ الأزرار تعمل
   - ✅ البيانات تتحدّث

---

## استكشاف الأخطاء

### ❌ ESP32 لا يتصل بـ WiFi
- تأكد من اسم الشبكة وكلمة المرور صحيحة
- جرّب الاقتراب من الراوتر
- أعد تشغيل ESP32

### ❌ WebSocket لا يتصل
- تأكد من IP جهازك صحيح
- تأكد من الخادم يعمل (`npm run dev`)
- جرّب `ping 192.168.1.X` من Terminal

### ❌ Serial Monitor لا يظهر رسائل
- تأكد من اختيار المنفذ الصحيح
- جرّب سرعة مختلفة (115200)
- أعد تشغيل Arduino IDE

---

## البيانات الحقيقية من الحساسات

إذا كان لديك حساسات فعلية (مثل مستشعرات الحركة):

```cpp
// قراءة حالة الموقف 1
int slot1 = digitalRead(SLOT1_PIN);  // 0 = فارغ، 1 = مشغول

// قراءة حالة الستار
int curtain = digitalRead(CURTAIN_PIN);

// إرسال البيانات الفعلية
String data = "SLOTS=" + String(freeSlots) + 
              ",P1=" + String(slot1) + 
              ",P2=" + String(slot2) + 
              ",P3=" + String(slot3) + 
              ",CUR=" + String(curtain);
```

---

## نصائح مهمة

✅ **استخدم Serial Monitor**: لتصحيح الأخطاء
✅ **تحقق من الاتصال**: جرّب `ping` من Terminal
✅ **أعد التشغيل**: إذا حدث خطأ، أعد تشغيل ESP32
✅ **راقب السجل**: شوف رسائل الخطأ في Serial Monitor

---

## الخطوة التالية

بعد الاتصال الناجح:

1. **أضف حساسات حقيقية**: وصّل مستشعرات الحركة
2. **أضف محركات**: وصّل محركات الحواجز والبوابة
3. **اختبر النظام الكامل**: تأكد من كل شيء يعمل

---

**استمتع بالتطوير! 🚀**
