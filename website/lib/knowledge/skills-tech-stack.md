# Keahlian Teknis & Kerangka Kerja (Technical Skills & Tech Stack)

## 1. Perangkat Keras, Mikrokontroler & IoT (Embedded Systems & IoT Hardware)
- **Mikrokontroler & Prosessor:** ESP32 (ESP-WROOM-32, ESP32-S3), STM32 (ARM Cortex-M), Arduino (Uno, Mega, Nano), Raspberry Pi (3B+, 4B, Compute Module).
- **Protokol Komunikasi Hardware & Industri:** MQTT (over TLS), HTTP/REST, WebSocket, LoRa & LoRaWAN, RS-485 / Modbus RTU/TCP, I2C, SPI, UART, CAN Bus.
- **Sensorika & Akuisisi Data:** Sensor kualitas air industri (Dissolved Oxygen, pH, TDS, Turbidity, Salinity), sensor iklim & suhu (DHT22, SHT31, DS18B20, BME280), sensor fisiologis (Pulse Oximeter MAX30102, MLX90614 Infrared Temp, FSR pressure pad), sensor jarak/navigasi (Kinect depth sensor, LiDAR, Ultrasonic, IMU MPU6050).
- **Aktuator & Power Management:** Inverter VFD, Motor Stepper & Driver (A4988, TB6600), Servo, DC Gear Motor dengan enkoder optik, Relay optocoupler, Solar Charge Controller (MPPT), BMS Lithium 18650/LiFePO4.
- **Desain Sirkuit & PCB:** KiCad, Proteus, Fritzing, perancangan skematik, routing 2-layer, prototipe milling & perakitan SMD manual.

## 2. Automasi Industri & Infrastruktur Kritis (Industrial Automation & Critical QA)
- **PLC:** Allen-Bradley (Rockwell Automation) ControlLogix, CompactLogix, Studio 5000 / RSLogix, Ladder Logic, Function Block Diagram (FBD), Structured Text.
- **SCADA & HMI:** FactoryTalk View, Wonderware, pengawasan antarmuka operator, alarm handling, event logging.
- **Sistem Keamanan & Fasilitas Bandara:**
  - Fire Alarm System: Notifier by Honeywell (NFS2-3030, AFP, addressable detectors, loop circuits).
  - Hold Baggage Screening (HBS): Leidos CT X-ray scanning system Level 1-4.
  - Public Address & Voice Evacuation: Bosch Praesideo, TOA VM series.
  - Jaringan Komunikasi Data: Cisco Enterprise Switches (Catalyst series), Fiber Optic (SM/MM), OTDR, structured cabling testing.
- **Metodologi Quality Assurance:** FAT (Factory Acceptance Testing), SAT (Site Acceptance Testing), witness testing, Root Cause Analysis (RCA), pembuatan ITP (Inspection and Test Plan), dan pelaporan Non-Conformance Report (NCR).

## 3. Rekayasa Perangkat Lunak & Backend (Software & Backend Engineering)
- **Bahasa Pemrograman:**
  - Python (Mahir): FastAPI, Django, NumPy, OpenCV, Pandas, scripting automasi, pengolahan data sensor.
  - C / C++ (Mahir): Firmware ESP32 (ESP-IDF, Arduino Framework), STM32 HAL, algoritma kontrol PID, real-time interrupt handling.
  - JavaScript / TypeScript (Mahir): Node.js, Express, Next.js, React, modern web development.
  - Java (Menengah): Dasar OOP, struktur data, bersertifikat Dicoding.
  - SQL: PostgreSQL, TimescaleDB, MySQL, penulisan kueri relasional teroptimasi, indeks pgvector.
- **Arsitektur API:** RESTful API design, OpenAPI / Swagger documentation, JWT authentication, Webhook, Rate limiting.
- **DevOps, Cloud & Linux:**
  - Sistem Operasi: Ubuntu Server, Debian, Raspberry Pi OS.
  - Containerization: Docker, Docker Compose, multi-stage builds.
  - Web Server & Reverse Proxy: Nginx, Caddy, Cloudflare Tunnel (Zero Trust), SSL/TLS (Let's Encrypt).
  - Monitoring & Logging: Grafana, Prometheus, Portainer.
  - Version Control & CI/CD: Git, GitHub Actions.

## 4. Robotika, Computer Vision & AI (Robotics & Applied AI)
- **Robot Operating System:** ROS Melodic / Noetic, ROS 2, konsep node, topics, services, URDF, TF coordinate transforms.
- **SLAM (Simultaneous Localization & Mapping):** Gmapping, Cartographer, 2D Occupancy Grid Mapping menggunakan Kinect depth data.
- **Computer Vision:** OpenCV (Python/C++), image preprocessing, edge detection, color space masking, depth map analysis.
- **Applied AI & RAG:** Integrasi Google Gemini API (model gemini-3.5-flash-lite, gemini-embedding-2), Supabase pgvector embedding search, prompt engineering, chatbot portofolio real-time.
