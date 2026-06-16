# Smart Parking System (IoT & Embedded Smart System)

![IoT](https://img.shields.io/badge/IoT-Smart%20Parking-blue)
![ESP32](https://img.shields.io/badge/ESP32-WiFi%20Gateway-green)
![Arduino](https://img.shields.io/badge/Arduino-Mega%20Controller-teal)
![MQTT](https://img.shields.io/badge/MQTT-Real--Time%20Communication-orange)
![Blynk](https://img.shields.io/badge/Blynk-IoT%20Cloud-lightblue)
![Status](https://img.shields.io/badge/Status-Completed-success)

## 📌 Project Overview

The **Smart Parking System** is an IoT and embedded systems project designed to automate parking lot management using sensors, actuators, RFID access control, and a real-time web dashboard.

The system detects vehicle presence, tracks parking slot availability, controls entry and exit gates, displays parking status, and supports remote monitoring through cloud and dashboard communication. It also includes an environmental protection feature using a smart roof/curtain mechanism that reacts to temperature changes.

This project was developed as an **IoT Lecture Project** at **Middle East University (MEU)**.

---

## 🎯 Main Idea

Traditional parking lots often lack real-time information about available spaces. Drivers may waste time searching for parking, which increases traffic, fuel consumption, and stress. This project solves the problem by providing:

- Real-time parking slot monitoring
- RFID-based access control
- Automated gate opening and closing
- Visual dashboard for slot status
- IoT cloud connectivity
- Environmental protection using a smart roof/curtain
- Manual control for gate and barriers

---

## 🖥️ Dashboard Preview

The project includes a real-time dashboard that displays the status of each parking slot, available slots, connection status, gate controls, curtain status, and barrier controls.

### Dashboard - All Slots Available

![Dashboard Green Status](assets/dashboard-green.png)

### Dashboard - One Slot Occupied

![Dashboard Occupied Status](assets/dashboard-occupied.png)

---

## 🧩 Physical Prototype

The physical prototype includes three parking slots, servo-based barriers, RFID access control, ultrasonic sensors, LED indicators, LCD display, microcontrollers, breadboard wiring, and smart roof/curtain mechanism.

### Main Prototype

![Smart Parking Prototype](assets/prototype-main.jpg)

### Prototype Side View

![Smart Parking Side View](assets/prototype-side.jpg)

### ESP32, Arduino, and Breadboard Wiring

![ESP32 and Breadboard](assets/breadboard-wiring.jpg)

---

## ✨ Features

### Parking Management

- Detects vehicle presence using ultrasonic sensors.
- Tracks available and occupied parking slots.
- Updates slot status in real time.
- Displays available slots on the dashboard.

### RFID Access Control

- Uses an RFID reader to validate authorized cards.
- Opens the entry gate only for valid users.
- Blocks access when the parking lot is full.
- Shows access messages on the LCD screen.

### Gate and Barrier Control

- Servo motor controls the main entry gate.
- Individual servos control parking slot barriers.
- Dashboard buttons allow manual gate and barrier control.

### Smart Roof / Curtain System

- Uses a temperature sensor such as DHT22 or LM35.
- Activates a DC stepper motor when temperature exceeds a threshold.
- Protects parked vehicles from heat and harsh weather conditions.

### IoT and Cloud Connectivity

- ESP32 connects the system to Wi-Fi.
- MQTT or Blynk can be used for cloud/dashboard communication.
- Data is sent through logical channels such as MQTT topics or Blynk Virtual Pins.
- The dashboard receives live updates without manual refresh.

---

## 🏗️ System Architecture

The system is based on a hybrid embedded and IoT architecture.

```text
Sensors / RFID / Buttons
        ↓
Arduino Mega
        ↓ UART / Serial
ESP32 Wi-Fi Gateway
        ↓
MQTT Broker / Blynk Cloud
        ↓
Web Dashboard / Mobile Dashboard
```

### Architecture Explanation

The **Arduino Mega** handles the main physical control tasks such as reading sensors, controlling servo motors, managing the RFID reader, and displaying messages on the LCD.

The **ESP32** acts as the IoT gateway. It receives system data from the Arduino and publishes it to the dashboard through Wi-Fi using MQTT or Blynk Cloud.

The **Dashboard** receives real-time data and allows the user to monitor and control the system remotely.

---

## 🔌 Hardware Components

| Component | Purpose |
|---|---|
| Arduino Mega | Main controller for sensors and actuators |
| ESP32 | Wi-Fi and IoT communication gateway |
| HC-SR04 Ultrasonic Sensors | Vehicle and distance detection |
| RFID RC522 Module | Access control and user authentication |
| RFID Cards/Tags | Authorized user identification |
| Servo Motors | Gate and slot barrier movement |
| DC Stepper Motor | Smart roof/curtain movement |
| DHT22 / LM35 Sensor | Temperature and environmental monitoring |
| 16x2 I2C LCD | Local messages and parking status |
| RGB LED | System status indication |
| Green LEDs | Parking slot availability indication |
| Passive Buzzer | Audio feedback for access events |
| LDR Sensors | Light/environment sensing |
| RTC Module | Time tracking and logging |
| Breadboard and Jumper Wires | Circuit connections |
| External Power Supply | Stable power for actuators |

---

## 📡 Communication Protocols

### MQTT

MQTT is used for lightweight real-time communication between the ESP32 and the web dashboard.

Example topic structure:

| MQTT Topic | Description |
|---|---|
| `parking/stall1/status` | Slot 1 status |
| `parking/stall2/status` | Slot 2 status |
| `parking/stall3/status` | Slot 3 status |
| `parking/weather/temp` | Temperature reading |
| `parking/gate/control` | Gate control command |
| `parking/barrier1/control` | Barrier 1 control command |

### Blynk IoT

Blynk can also be used as a cloud backend and mobile dashboard. The ESP32 connects to Blynk Cloud using a Template ID and Auth Token.

Example Virtual Pins:

| Virtual Pin | Function |
|---|---|
| `V0` | Parking slot status |
| `V1` | Temperature value |
| `V2` | Full/Empty status |
| `V3` | Manual gate control |

---

## 🔄 System Workflow

### Entry and Access Control

1. The ultrasonic sensor detects a vehicle near the entrance.
2. The LCD asks the driver to scan an RFID card.
3. The RFID reader checks the card UID.
4. The system checks if there are available parking slots.
5. If access is valid and parking is available:
   - The gate servo opens.
   - The vehicle enters.
   - The available slot counter is updated.
   - The dashboard updates in real time.
6. If access is invalid or the lot is full:
   - The gate remains closed.
   - The LCD displays an error message.
   - The buzzer and LEDs provide feedback.

### Smart Roof / Curtain Logic

1. The temperature sensor reads environmental data.
2. The ESP32 sends temperature data to the dashboard.
3. If the temperature exceeds the safety threshold:
   - The system enters protection mode.
   - The stepper motor activates the roof/curtain.
   - A notification or alert can be sent to the user.
4. When the temperature returns to normal:
   - The roof/curtain returns to normal position.

---

## 🧠 Software Logic

The project uses Arduino IDE for embedded firmware and Visual Studio Code for the dashboard interface.

### Arduino Responsibilities

- Read ultrasonic sensors.
- Read RFID cards.
- Control gate servo.
- Control slot barrier servos.
- Control LCD, buzzer, and LEDs.
- Send system status to ESP32.

### ESP32 Responsibilities

- Connect to Wi-Fi.
- Communicate with MQTT Broker or Blynk Cloud.
- Receive data from Arduino through Serial/UART.
- Publish real-time parking data.
- Receive dashboard control commands.

### Dashboard Responsibilities

- Display number of available slots.
- Show each slot as available or occupied.
- Show gate and curtain status.
- Provide buttons for manual control.
- Show connection status and system alerts.

---

## 🛠️ Technologies Used

| Technology | Usage |
|---|---|
| Arduino IDE | Microcontroller programming |
| C/C++ | Arduino and ESP32 firmware |
| ESP32 Wi-Fi | Cloud and dashboard connectivity |
| MQTT | Real-time publish/subscribe communication |
| Blynk IoT | Cloud dashboard and mobile control |
| HTML | Dashboard structure |
| CSS | Dashboard design |
| JavaScript | Dashboard logic and live updates |
| MQTT.js | Web dashboard MQTT client |
| Visual Studio Code | Dashboard development |
| Proteus / Diagrams | Documentation and schematic support |

---

## 📁 Recommended Repository Structure

```text
smart-parking-system/
│
├── README.md
├── docs/
│   ├── Iot Smart Parking IOT System Project.docx
│   ├── Smart Parking System chapter 2.docx
│   ├── Smart Parking System chapter 3.pdf
│   ├── Smart Parking System chapter 4.docx
│   └── Smart Parking System chapter 5.pdf
│
├── hardware/
│   ├── schematics/
│   └── diagrams/
│
├── firmware/
│   ├── arduino-mega/
│   │   └── smart_parking_arduino.ino
│   └── esp32/
│       └── smart_parking_esp32.ino
│
├── dashboard/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── assets/
│   ├── dashboard-green.png
│   ├── dashboard-occupied.png
│   ├── prototype-main.jpg
│   ├── prototype-side.jpg
│   └── breadboard-wiring.jpg
│
└── .gitignore
```

---

## 🚀 How to Run the Project

### 1. Upload Arduino Code

1. Open Arduino IDE.
2. Connect Arduino Mega.
3. Select the correct board and COM port.
4. Install required libraries:
   - `SPI`
   - `MFRC522`
   - `Wire`
   - `LiquidCrystal_I2C`
   - `Servo`
5. Upload the Arduino firmware.

### 2. Upload ESP32 Code

1. Connect ESP32 to your computer.
2. Select ESP32 board in Arduino IDE.
3. Install required libraries:
   - `WiFi`
   - `PubSubClient` for MQTT
   - or `BlynkSimpleEsp32` for Blynk
4. Add Wi-Fi credentials.
5. Add MQTT broker details or Blynk Auth Token.
6. Upload the ESP32 firmware.

### 3. Run the Dashboard

Open the dashboard folder in VS Code, then run it using Live Server.

```bash
cd dashboard
```

Open:

```text
index.html
```

### 4. Connect MQTT / Blynk

For MQTT:

- Use a broker such as Mosquitto, HiveMQ, or Adafruit IO.
- Set broker IP and port in ESP32 code.
- Set the same broker details in dashboard JavaScript.

For Blynk:

- Create a Blynk template.
- Select ESP32 as hardware.
- Set Wi-Fi as connection type.
- Create Virtual Pins.
- Copy Template ID and Auth Token into ESP32 code.

---

## ✅ Results

The implemented system successfully demonstrates:

- Real-time parking slot monitoring.
- Automatic gate control.
- RFID-based secure access.
- Dashboard-based monitoring and control.
- Slot availability status using green/red indicators.
- Curtain and gate status display.
- Manual control of gate and barriers.
- IoT communication between hardware and dashboard.

---

## 📌 Future Improvements

- Add a database for parking history.
- Add user login for the dashboard.
- Add mobile app support.
- Add camera-based license plate recognition.
- Add payment system integration.
- Improve wire management and PCB design.
- Add cloud storage for long-term analytics.
- Add more parking slots and scalable topic structure.

---

## 👥 Team Members

| Name | Student ID |
|---|---|
| Yazan Ahmad Al-Nusairat | 202220195 |
| Ahmad Abed El-Thahir Mohamed Arafat | 202220358 |
| Osama Ibrahim | 202220424 |
| Abdullah Wajeeh Ahmed Selmi | 202220069 |

---

## 👨‍🏫 Supervisor

**Professor Rashed Al Azzeh**

---

## 🏫 University

**Middle East University (MEU)**  
Faculty of Information Technology  
Department of Computer Science / Artificial Intelligence

---

## 📄 Project Documentation

The full project documentation is included in the `docs/` folder and contains:

- Problem definition and use case
- Hardware components
- Communication protocols
- Cloud/backend platform using Blynk IoT
- Project documentation, schematic, flowcharts, and code documentation

---

## 📜 License

This project was created for academic and educational purposes.
