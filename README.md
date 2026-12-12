# ATMOS — Weather Intelligence

A fast, single-page weather web app for the Philippines and the world. ATMOS turns raw forecast data into things people can act on: heat warnings, rain timing, practical advice, an animated rain map, farm guidance and a tropical-cyclone watch. It runs entirely in the browser, needs no account and no API key, and can be installed on a phone like an app.

**Live site:** https://dave640-creator.github.io/Weather-Web-App/

---

## Features

### Weather at a glance
- **Auto-detect location** on first open (GPS, with an IP-based fallback if permission is denied). Search any city, town or country, or tap **My location**.
- **Current conditions:** temperature, feels-like, humidity, wind (with direction arrow), pressure, visibility, rain chance and UV index.
- **Hourly forecast** (next 24 hours) with a temperature chart, and a **5-day outlook** with rain probability.
- **Air quality:** US AQI, PM2.5, PM10 and ozone, shown on a colour scale.
- **°C / °F** toggle, favourites and recent locations.

### Intelligence and safety
- **Heat index and PAGASA-style heat classes:** Caution, Extreme caution, Danger, Extreme danger, with plain-language health tips.
- **Weather warnings** for thunderstorms, heavy rain, strong winds, high UV, unhealthy air, low visibility and nearby tropical cyclones.
- **Smart advice cards:** umbrella, laundry drying window, best time to exercise, sun protection, what to wear and commute conditions, all computed from the hourly forecast.
- **Atmos score** for outdoor conditions, **best time today**, trends and a **today vs tomorrow** comparison.
- **Sun path** with sunrise, sunset, a live countdown and **golden hour** windows. Times use the selected place's own clock, not the browser's timezone.

### Maps and rain
- **Animated rain forecast** on the map (past 3 hours to the next 12 hours) with play/pause and a time slider.
- **Live radar** layer (RainViewer) and a **cloud cover** layer.
- **"Rain in about X minutes" banner**, based on 15-minute forecast data.
- Click anywhere on the map to see the weather for that point.

### Storms
- **Storm watch:** lists active tropical cyclones from GDACS with distance and bearing from your location, impact level and markers on the map. Includes links to the official PAGASA bulletin and Windy.

### Farm and garden
- Soil moisture and soil temperature, water loss (evapotranspiration) and 5-day rainfall, plus field advice on irrigation, planting, spraying, harvest drying, heat stress and fungal-disease risk.

### Personalisation
- **15 themes** (Auto, 8 dark, 6 light): Atmos, Midnight, Aurora, Sunset, Ocean, Forest, Rose, Dusk, Daylight, Sand, Mint, Blush, Lavender, Paper. The choice is remembered.
- **English / Filipino** language toggle (400+ translated strings). Defaults to the browser language. Use `?lang=fil` or `?lang=en` in the URL to force one.
- **Compare cities:** up to 3 places side by side, with Warmest, Coolest and Wettest badges.
- **Share link:** copies a URL that opens the same place, for example `?city=Tangub`.

### App-like behaviour
- **Installable (PWA):** add to the home screen on Android, iPhone and desktop.
- **Offline mode:** the last viewed places are saved and shown when there is no connection.
- **Rain alerts:** an optional notification about 30 minutes before rain starts (works while the page or installed app is open).
- **Adaptive performance:** the app measures frame rate and switches to a lighter visual mode on slow devices. Animations pause off-screen and in background tabs, and respect *reduce motion*. Force it with `?lite=1`, or turn auto-detect off with `?lite=0`.

---

## How it works

ATMOS is a static site. Everything runs in the browser, and the data comes straight from free public APIs.

| Purpose | Source |
|---|---|
| Forecast, hourly and daily data, 15-minute nowcast, soil and evapotranspiration, rain grid, cloud cover, geocoding | [Open-Meteo](https://open-meteo.com/) |
| Air quality | Open-Meteo Air Quality (CAMS) |
| Live radar tiles | [RainViewer](https://www.rainviewer.com/api.html) |
| Tropical cyclones | [GDACS](https://www.gdacs.org/) (UN / European Commission) |
| Map tiles | © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors |
| Place name from GPS | [BigDataCloud](https://www.bigdatacloud.com/) reverse geocoding |
| Approximate location without GPS | ipwho.is and geojs.io |
| Map library | [Leaflet](https://leafletjs.com/) 1.9.4 |
| Charts | [Chart.js](https://www.chartjs.org/) 4.4.9 (loaded only when needed) |

Heat index uses the NWS (Rothfusz) formula with PAGASA's classification thresholds. The rain forecast layer interpolates an Open-Meteo hourly rainfall grid and colours it in PAGASA-style bands.

---

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app (HTML, CSS and JavaScript in one file) |
| `sw.js` | Service worker for offline use and caching |
| `manifest.webmanifest` | Install metadata for the PWA |
| `icon-192.png`, `icon-512.png` | App icons |
| `icon-maskable-512.png` | Icon for Android's masked (circle/squircle) launchers |
| `apple-touch-icon.png` | Icon for iPhone and iPad home screens |

All files must stay together in the same folder (the repository root).

## Deploy on GitHub Pages

1. Put all the files above in the root of the repository.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
3. Open `https://<username>.github.io/<repository>/`. After an update, hard refresh (Ctrl+Shift+R) so the browser does not show a cached copy.

The site must be served over **HTTPS** for GPS, the service worker, notifications and install to work. Opening `index.html` directly from a folder (`file://`) still loads the weather, but location falls back to the IP lookup and offline/install features are unavailable.

## URL options

| Parameter | Example | Effect |
|---|---|---|
| `city` | `?city=Tangub` | Opens that place |
| `lat`, `lon`, `name` | `?lat=8.06&lon=123.75&name=Tangub` | Opens exact coordinates (used by the Share button) |
| `lang` | `?lang=fil` | Forces Filipino or English |
| `lite` | `?lite=1` | Forces light mode (`0` disables auto-switching) |

---

## Limitations

- **The rain forecast layer is model data, not live radar.** It is a smoothed forecast (cells of roughly 10–25 km) and is not as sharp as real radar. It is labelled as such in the app.
- **Live radar coverage varies by region.** RainViewer's free API provides past radar only (about 2 hours). If an area has no radar coverage, no colours appear; use the Rain forecast layer instead.
- **Storm names are international.** GDACS uses international names, while PAGASA uses its own local names inside the Philippine Area of Responsibility. Always confirm with the official [PAGASA bulletin](https://www.pagasa.dost.gov.ph/).
- **Rain alerts need the page or app to be open.** There is no push server, so a closed browser cannot send notifications.
- **Farm advice is general guidance** from model data. For crop-specific recommendations, consult the local agriculture office or PAGASA agri-weather.
- **IP-based location is approximate** (city level) and can point to the wrong city depending on the internet provider.
- **Free APIs have rate limits.** This is fine for personal and school use. Heavy traffic would need API keys or a proxy.
- **Forecasts are estimates.** Do not rely on ATMOS alone for safety decisions during severe weather; follow official advisories.

## Privacy

ATMOS has no accounts and no server of its own. Preferences (theme, language, units, favourites, recent places, alert setting) and the last viewed places are saved only in your browser's local storage. To provide features, the browser sends coordinates or the IP address to the third-party services listed above (Open-Meteo, BigDataCloud, ipwho.is, geojs.io, RainViewer, GDACS and OpenStreetMap tile servers). Their own privacy policies apply.

## Credits

Weather and air-quality data by Open-Meteo. Radar by RainViewer. Cyclone data by GDACS. Map data © OpenStreetMap contributors. Built with Leaflet and Chart.js. Typography: Bricolage Grotesque and Figtree (Google Fonts).

## Author

Developed as a school project at Tangub City Global College.
