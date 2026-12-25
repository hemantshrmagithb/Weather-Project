![Daylight — Weather dashboard with a mountain sunrise](docs/daylight.svg)

# Daylight

Daylight is a responsive weather dashboard built with HTML, CSS, and JavaScript. Search for a city or use your device’s location to see current conditions, the next 24 hours, and a seven-day forecast in local time.

It runs directly in the browser with **no API key, build step, or package installation**.

## Explore the forecast

| View | What you can check |
| --- | --- |
| Current conditions | Temperature, feels-like temperature, humidity, wind, daily precipitation probability, and sunset |
| Hourly forecast | Navigate the next 24 hours to compare temperatures, conditions, and precipitation chances |
| Seven-day outlook | Compare daily highs, lows, weather descriptions, and precipitation probabilities |
| Weather details | UV index, visibility, pressure, cloud cover, wind gusts and direction, sunrise, and daylight duration |

Switch between °C and °F to change temperature, wind speed, and visibility units together. The illustrated landscape includes moving clouds, lake reflections, and weather-dependent rain or snow. Animations respect the device’s reduced-motion preference.

## Run locally

With Git and Python 3 installed, run the following commands.

```sh
git clone https://github.com/hemantshrmagithb/Weather-Project.git
cd Weather-Project
python3 -m http.server 8271 --bind 127.0.0.1
```

Open [Daylight on localhost](http://127.0.0.1:8271/). An internet connection is required for city search and live weather. Press **Ctrl+C** in the terminal to stop the server.

## Location and privacy

- On startup, Daylight shows the last city selected in this browser or a labeled example city while requesting device location.
- If permission is granted and coordinates are available, the app rounds them to two decimal places and sends them to Open-Meteo for the forecast. Device coordinates are not saved in local storage.
- If location access is denied or times out, the existing forecast stays visible. Use the location icon to retry or select a city manually.
- City searches go to Open-Meteo’s geocoding service. The selected city’s name, country, and coordinates are saved in browser local storage for the next visit.

For deployment, serve the repository root over **HTTPS** so visitors can use browser geolocation. Each browser manages its own permissions and saved city.

## Project structure

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Page structure, search, controls, and base styles |
| [theme.css](theme.css) | Responsive layout, light theme, and animated wallpaper |
| [app.js](app.js) | City search, device location, API requests, forecast rendering, and unit conversion |
| [landscape.js](landscape.js) | Animated mountain and lake scene drawn with Canvas |
| [instruments.js](instruments.js) | SVG weather gauges, compass, and daylight calculations |

## Data sources

Weather forecasts come from [Open-Meteo](https://open-meteo.com/en/docs). The [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) provides location search using [GeoNames](https://www.geonames.org/) data.
