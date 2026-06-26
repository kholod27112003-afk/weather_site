# 🌤️ Skyvault — Weather App

A clean, minimal weather web app built with pure **HTML, CSS & JavaScript**. No frameworks, no API key required.

---

## ✨ Features

- 🔍 **Search any city** in the world by name
- 🌡️ **Toggle °C / °F** — all values update instantly
- 🎨 **Dynamic background** — changes color based on weather condition
  - ☀️ Sunny → warm golden tones
  - ☁️ Cloudy → slate grey-blue
  - 🌧️ Rain → deep navy
  - ❄️ Snow → cold teal-blue
  - ⛈️ Storm → deep purple-black
- 📊 **Current stats** — Feels Like, Humidity, Wind Speed
- 📅 **7-Day Forecast** with icons and high/low temps
- 📱 **Fully responsive** — works on mobile and desktop

---

## 🚀 Getting Started

No installation needed. Just open the file in your browser.

```bash
# Clone or download the project, then:
open weather.html
```

Or simply **double-click** `weather.html` — it works offline for the UI, and fetches live weather data when connected.

---

## 🌐 API Used

This app uses [Open-Meteo](https://open-meteo.com/) — a **free, open-source** weather API.

| Endpoint | Purpose |
|---|---|
| `geocoding-api.open-meteo.com` | City name → coordinates |
| `api.open-meteo.com/v1/forecast` | Current weather + 7-day forecast |

> ✅ No API key required. No sign-up needed.

---

## 📁 Project Structure

```
weather-app/
├── weather.html       # Full app (HTML + CSS + JS in one file)
├── weather-preview.png
└── README.md
```

---

## 🛠️ Built With

| Technology | Role |
|---|---|
| HTML5 | Structure |
| CSS3 | Styling, animations, glassmorphism |
| Vanilla JavaScript | Logic, API calls |
| [Open-Meteo API](https://open-meteo.com/) | Live weather data |
| [Google Fonts – Outfit & Inter](https://fonts.google.com/) | Typography |

---

## 📄 License

Free to use and modify for personal or educational projects.
