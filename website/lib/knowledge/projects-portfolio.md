# Portofolio Proyek Rekayasa & Produk (Engineering Projects Portfolio)

## 1. Proyek Infrastruktur Bandara (Airport Electronic QA)
- **Status:** Berjalan (Active Infrastructure Role, 2023 – Sekarang)
- **Peran:** Electronic Officer - Quality Assurance
- **Deskripsi:** Pengawasan penjaminan mutu dan commissioning seluruh sistem elektronika bandara pada proyek perluasan Bandara Sultan Hasanuddin Makassar (PT Angkasa Pura I).
- **Teknologi & Sistem:** Allen-Bradley PLC, SCADA, Cisco Networks, Notifier Fire Alarm System, Leidos HBS (Hold Baggage Screening) X-ray, Bosch/TOA Public Address System, FAT & SAT.

## 2. Aquanotes — Smart Aquaculture IoT Platform
- **Status:** Produksi (Production, 2023 – Sekarang)
- **Peran:** Project Lead, Systems Architect & Infrastructure Lead (Aerasea)
- **Deskripsi:** Platform IoT industri lengkap untuk pemantauan kualitas air tambak budidaya udang vaname secara real-time. Membantu petambak mencegah kematian massal udang akibat anjloknya kadar oksigen terlarut (DO) atau fluktuasi pH.
- **Komponen Sistem:**
  - **Node Sensor Lapangan:** Berbasis mikrokontroler ESP32 dengan enclosure tahan air IP66/IP67, menggunakan probe industri untuk Dissolved Oxygen (DO), pH, TDS, dan Suhu air. Menggunakan sleep modes dan transmisi berkala untuk efisiensi daya.
  - **Protokol Komunikasi:** MQTT dan HTTP REST API dengan payload JSON terkompresi.
  - **Backend API:** Node.js / Express dan FastAPI (Python) untuk pemrosesan aliran data time-series dan pemicu peringatan dini (early warning system).
  - **Database & Server:** PostgreSQL / TimescaleDB, Redis, dideploy dengan Docker Compose pada Linux VPS di balik Nginx dan Cloudflare Tunnel.
  - **Dashboard:** Dashboard web React/Next.js responsif dan aplikasi mobile untuk pemantauan real-time status kolam dan histori grafik.
- **Repository:** https://github.com/Frey210/aquanotes-triangle

## 3. Ergoquipt — Sistem Pengukuran Ergonomi & Fisiologi Kerja
- **Status:** Produksi & Terdaftar HKI (Production, 2024 – Sekarang)
- **Peran:** CTO & Systems Architect (Aerasea)
- **Deskripsi:** Perangkat dan platform terpadu untuk pengujian kesehatan kerja dan ergonomi pekerja industri. Mengukur parameter fisiologis seperti waktu reaksi visual/auditori (Reaction Time Test), suhu membran timpani (ear temperature), dan laju detak jantung (heart rate) untuk mendeteksi kelelahan kerja (fatigue) sebelum kecelakaan kerja terjadi.
- **Hak Cipta / HKI:** Terdaftar resmi pada Pangkalan Data Kekayaan Intelektual Kemenkumham RI dengan Nomor Pencatatan **EC00202406958**.
- **Teknologi:** ESP32, Optical/Auditory stimulus hardware, Backend Node.js / Express, PostgreSQL, Web Admin Portal, Mobile Companion App.
- **Repository:** https://github.com/Frey210/Ergoquipt-Backend

## 4. Dento Smart — Smart Dental Equipment Monitoring
- **Status:** Produksi (Production, 2024)
- **Peran:** Lead Hardware & Firmware Engineer (Kolaborasi Inkubator Startup Unhas)
- **Deskripsi:** Modul cerdas untuk memantau status operasional dan kondisi kelistrikan peralatan klinik gigi (dental unit) secara real-time guna perawatan preventif (predictive maintenance).
- **Teknologi:** ESP32, Current & Voltage sensors, FastAPI backend dengan OpenAPI / Swagger docs, React frontend dashboard, Nginx, Docker.
- **Repository:** https://github.com/Frey210/Dento-smart-frimware, https://github.com/Frey210/Dento-smart-backend

## 5. Y-BOT Kinect SLAM — Robot Bergerak Otonom Pemetaan & Navigasi
- **Status:** Riset Publikasi & Tugas Akhir (2022 – 2023)
- **Peran:** Peneliti Utama / Roboticist
- **Deskripsi:** Robot mobile differential drive otonom yang menggunakan sensor kedalaman Microsoft Kinect Xbox 360 untuk pemetaan 2D/3D dan navigasi dalam ruangan menggunakan algoritma SLAM (Simultaneous Localization and Mapping).
- **Publikasi Ilmiah:** Diterbitkan di JITET (Jurnal Informatika dan Teknik Elektro Terapan) Universitas Lampung pada tahun 2023.
- **Teknologi:** ROS (Robot Operating System), Python, OpenCV, Kinect Depth Sensor SDK, Arduino Mega / STM32 untuk motor drive PID.
- **Repository:** https://github.com/Frey210/Y-BOT_Kinect_SLAM

## 6. Smart Broiler Chicken Coop (Kandang Ayam Broiler Pintar)
- **Status:** Riset Hibah Nasional Didanai (PKM-PI Kemendikbudristek 2021)
- **Peran:** Tim Pengembang Teknis (Ketua Tim / IoT Developer)
- **Deskripsi:** Sistem otomatisasi mikroklimat kandang ayam broiler berbasis IoT. Mengatur suhu, kelembaban, dan sirkulasi kipas blower otomatis serta feeding schedule untuk meningkatkan produktivitas peternak rakyat dan mengurangi tingkat kematian bibit ayam.
- **Teknologi:** ESP8266 / Arduino, Sensor DHT22, Relai aktuator kipas dan heater, MQTT, Aplikasi monitoring seluler.

## 7. Smart Healing Aerochair
- **Status:** Riset Hibah Nasional Didanai (PKM-KC Kemendikbudristek 2022)
- **Peran:** Tim Pengembang Sistem Mekatronika & Kontrol
- **Deskripsi:** Kursi terapi dan relaksasi ergonomis otomatis untuk mengurangi resiko cedera tulang belakang dan kelelahan postur tubuh pada pekerja kantoran dan pengguna jangka panjang.
- **Teknologi:** Arduino, Pneumatic / vibration actuators, sensor tekanan FSR, kontrol mikrokontroler terprogram.

## 8. Automatic Fish Feeder IoT (Pemberi Pakan Ikan Otomatis)
- **Status:** Selesai (2023)
- **Peran:** Firmware & Hardware Engineer
- **Deskripsi:** Mesin dispenser pakan ikan otomatis terjadwal dengan takaran presisi berbasis load-cell dan konektivitas WiFi untuk kolam budidaya.
- **Teknologi:** ESP32, RTC DS3231, Stepper Motor Driver, Load Cell HX711, Blynk / MQTT.
- **Repository:** https://github.com/Frey210/aquanotes-triangle
