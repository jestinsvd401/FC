import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_WEATHER_PLACE,
  DEFAULT_WEATHER_PLACE_ID,
  DISPLAY_TIMEZONE,
  OPEN_METEO_CURRENT,
  OPEN_METEO_TIMEZONE,
  TAIPEI_LATITUDE,
  TAIPEI_LONGITUDE,
  WEATHER_COUNTRY_ORDER,
  WEATHER_PLACES,
  WEATHER_REFRESH_MS,
  buildOpenMeteoUrl,
  dateFromOpenMeteoTime,
  formatClock,
  formatObservedClock,
  formatWeatherValue,
  getWeatherPlace,
  parseCurrentWeather,
  placesForCountry,
} from "./weather";

test("Taipei is the default Open-Meteo place in Asia/Taipei", () => {
  assert.equal(DEFAULT_WEATHER_PLACE_ID, "taipei");
  assert.equal(DEFAULT_WEATHER_PLACE.latitude, TAIPEI_LATITUDE);
  assert.equal(DEFAULT_WEATHER_PLACE.longitude, TAIPEI_LONGITUDE);
  assert.equal(DEFAULT_WEATHER_PLACE.timezone, "Asia/Taipei");
  const href = buildOpenMeteoUrl();
  const url = new URL(href);
  assert.equal(url.origin, "https://api.open-meteo.com");
  assert.equal(url.pathname, "/v1/forecast");
  assert.equal(url.searchParams.get("latitude"), String(TAIPEI_LATITUDE));
  assert.equal(url.searchParams.get("longitude"), String(TAIPEI_LONGITUDE));
  assert.equal(url.searchParams.get("current"), OPEN_METEO_CURRENT);
  assert.equal(url.searchParams.get("timezone"), OPEN_METEO_TIMEZONE);
});

test("catalog covers several cities in Taiwan, Vietnam, Indonesia, Thailand, and the Philippines", () => {
  const counts = Object.fromEntries(
    WEATHER_COUNTRY_ORDER.map((country) => [country, placesForCountry(country).length]),
  );
  assert.equal(WEATHER_COUNTRY_ORDER.join(","), "TW,VN,ID,TH,PH");
  assert.ok(counts.TW >= 5);
  assert.ok(counts.VN >= 5);
  assert.ok(counts.ID >= 5);
  assert.ok(counts.TH >= 5);
  assert.ok(counts.PH >= 5);
  assert.ok(WEATHER_PLACES.every((place) => place.timezone.startsWith("Asia/")));
});

test("changing place rebuilds Open-Meteo lat/lon and timezone", () => {
  const taipei = buildOpenMeteoUrl(getWeatherPlace("taipei"));
  const bangkok = buildOpenMeteoUrl(getWeatherPlace("bangkok"));
  const jakarta = buildOpenMeteoUrl(getWeatherPlace("jakarta"));
  const manila = buildOpenMeteoUrl(getWeatherPlace("manila"));
  const hanoi = buildOpenMeteoUrl(getWeatherPlace("hanoi"));
  assert.notEqual(taipei, bangkok);
  assert.match(bangkok, /timezone=Asia%2FBangkok/);
  assert.match(jakarta, /timezone=Asia%2FJakarta/);
  assert.match(manila, /timezone=Asia%2FManila/);
  assert.match(hanoi, /timezone=Asia%2FHo_Chi_Minh/);
  assert.equal(new URL(bangkok).searchParams.get("latitude"), "13.7563");
  assert.equal(new URL(hanoi).searchParams.get("longitude"), "105.8542");
});

test("parseCurrentWeather reads live current fields and rejects incomplete payloads", () => {
  const weather = parseCurrentWeather({
    timezone: "Asia/Taipei",
    current_units: {
      temperature_2m: "°C",
      relative_humidity_2m: "%",
      apparent_temperature: "°C",
      wind_speed_10m: "km/h",
    },
    current: {
      time: "2026-12-21T12:00",
      temperature_2m: 18.4,
      relative_humidity_2m: 71,
      apparent_temperature: 17.2,
      wind_speed_10m: 12.6,
    },
  });
  assert.ok(weather);
  assert.equal(weather.temperature, 18.4);
  assert.equal(weather.humidity, 71);
  assert.equal(weather.apparentTemperature, 17.2);
  assert.equal(weather.windSpeed, 12.6);
  assert.equal(weather.timezone, "Asia/Taipei");
  assert.equal(parseCurrentWeather({ current: { temperature_2m: 20 } }), null);
});

test("formatWeatherValue keeps degree units tight", () => {
  assert.equal(formatWeatherValue(18.4, "°C"), "18.4°C");
  assert.equal(formatWeatherValue(71, "%"), "71%");
  assert.equal(formatWeatherValue(12.6, "km/h"), "12.6 km/h");
});

test("weather auto-refresh is 15 minutes and clocks display in Asia/Taipei", () => {
  assert.equal(WEATHER_REFRESH_MS, 15 * 60 * 1000);
  assert.equal(DISPLAY_TIMEZONE, "Asia/Taipei");
  const taipeiNoon = dateFromOpenMeteoTime("2026-12-21T12:00", "Asia/Taipei");
  assert.ok(taipeiNoon);
  assert.equal(taipeiNoon.toISOString(), "2026-12-21T04:00:00.000Z");
  const bangkokMorning = dateFromOpenMeteoTime("2026-12-21T10:45", "Asia/Bangkok");
  assert.ok(bangkokMorning);
  const asTaipei = formatObservedClock("2026-12-21T10:45", "Asia/Bangkok", "en");
  assert.ok(asTaipei);
  assert.match(asTaipei, /11:45/);
  assert.match(formatClock(new Date("2026-12-21T03:52:00.000Z"), DISPLAY_TIMEZONE, "en"), /11:52/);
});
