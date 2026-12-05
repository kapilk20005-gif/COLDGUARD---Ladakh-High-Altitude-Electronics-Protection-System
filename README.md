# COLDGUARD – Ladakh High-Altitude Electronics Protection System

## Web dashboard

The dashboard includes Firebase Email/Password authentication, account registration, password reset, sign-out, and responsive layouts for desktop, tablet, and mobile.

### Run locally

1. Extract the project ZIP.
2. Open the project folder in VS Code.
3. Start the folder with a local web server (for example, the VS Code Live Server extension).
4. Open `auth.html` from the local server. Do not open pages using the `file://` protocol.
5. In Firebase Console, open **Authentication → Sign-in method** and enable **Email/Password**.
6. Under **Authentication → Settings → Authorized domains**, ensure the hostname used for testing/deployment is listed.
7. Confirm the Firebase web-app settings in `js/config.js` match the Firebase project you intend to use.

### Firebase notes

- Firebase Authentication handles password storage and authentication. This project does not store raw passwords in Firestore or local storage.
- The Firebase web config in `js/config.js` is client-side configuration, not a private server credential. Do not put service-account private keys in frontend files.
- Authentication protects the dashboard interface, but Firestore data access must also be protected with Firestore Security Rules.
- The dashboard currently reads telemetry from the `nodes` Firestore collection and each node's `readings` subcollection. Confirm your Firestore rules match the actual ESP32 write path and intended operator access before deployment.
- If Firestore has no node data (or Firebase is not configured), the Master Node detail shows changing synthetic readings and is labeled "Demo Connected (simulated)." Forward Base readings remain unchanged. Demo readings are not hardware telemetry and are never written to Firestore.
- Do not deploy permissive public read/write rules. If the ESP32 writes telemetry directly to Firestore, design a separate trusted device-write mechanism; do not give every signed-in browser write permission.
- Registration is currently open to anyone who can reach `auth.html`. For a restricted operational deployment, disable public registration and provision approved operator accounts or add an administrator approval workflow. The current project does not implement role-based authorization.

## Hardware Connections

The prototype uses an ESP32-WROOM-32E as the main controller. The BMP280 temperature/pressure sensor and SSD1306 OLED display communicate with the ESP32 through the I²C interface.

| Component | Pin | ESP32 Pin |
|---|---|---|
| BMP280 | VCC | 3.3V |
| BMP280 | GND | GND |
| BMP280 | SDA | GPIO 21 |
| BMP280 | SCL | GPIO 22 |
| OLED (SSD1306) | VCC | 3.3V |
| OLED (SSD1306) | GND | GND |
| OLED (SSD1306) | SDA | GPIO 21 |
| OLED (SSD1306) | SCL | GPIO 22 |
| Relay Module | IN | GPIO 18 |
| Relay Module | GND | GND |
| Relay Module | VCC | 5V |

### I²C Configuration

The BMP280 and OLED share the same I²C bus:

- SDA → GPIO 21
- SCL → GPIO 22
- BMP280 I²C Address → 0x77
- OLED I²C Address → 0x3C

### Relay Configuration

The relay module used in the prototype is active-LOW:

- GPIO 18 LOW → Relay ON → Heater ON
- GPIO 18 HIGH → Relay OFF → Heater OFF

### Temperature Control

The heater is controlled using a hysteresis-based temperature control system:

- Temperature ≤ 13°C → Heater ON
- Temperature ≥ 15°C → Heater OFF
- 13°C–15°C → Previous heater state is maintained

This hysteresis prevents rapid ON/OFF switching of the heater around the threshold temperature.
