/** Current weather via Open-Meteo. No API key. Taipei is the default place. */

import type { Locale } from "@/types/i18n";

export const OPEN_METEO_BASE_URL = "https://api.open-meteo.com/v1/forecast";
export const OPEN_METEO_CURRENT =
  "temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m";
export const DEFAULT_WEATHER_PLACE_ID = "taipei";
export const OPEN_METEO_TIMEZONE = "Asia/Taipei";
export const DISPLAY_TIMEZONE = "Asia/Taipei";
export const WEATHER_REFRESH_MS = 15 * 60 * 1000;

export type WeatherCountry = "TW" | "VN" | "ID" | "TH" | "PH";

export const WEATHER_COUNTRY_ORDER: WeatherCountry[] = ["TW", "VN", "ID", "TH", "PH"];

export type WeatherPlace = {
  id: string;
  country: WeatherCountry;
  latitude: number;
  longitude: number;
  timezone: string;
  names: Record<Locale, string>;
};

function names(en: string, localized: Partial<Record<Locale, string>> = {}): Record<Locale, string> {
  return {
    en,
    "zh-TW": localized["zh-TW"] ?? en,
    id: localized.id ?? en,
    vi: localized.vi ?? en,
    tl: localized.tl ?? en,
    th: localized.th ?? en,
  };
}

export const WEATHER_PLACES: WeatherPlace[] = [
  {
    id: "taipei",
    country: "TW",
    latitude: 25.033,
    longitude: 121.5654,
    timezone: "Asia/Taipei",
    names: names("Taipei", { "zh-TW": "台北", vi: "Đài Bắc", th: "ไทเป" }),
  },
  {
    id: "new-taipei",
    country: "TW",
    latitude: 25.017,
    longitude: 121.4628,
    timezone: "Asia/Taipei",
    names: names("New Taipei", { "zh-TW": "新北", vi: "Tân Bắc", th: "นิวไทเป" }),
  },
  {
    id: "taoyuan",
    country: "TW",
    latitude: 24.9936,
    longitude: 121.301,
    timezone: "Asia/Taipei",
    names: names("Taoyuan", { "zh-TW": "桃園", vi: "Đào Viên", th: "เถาหยวน" }),
  },
  {
    id: "taichung",
    country: "TW",
    latitude: 24.1477,
    longitude: 120.6736,
    timezone: "Asia/Taipei",
    names: names("Taichung", { "zh-TW": "台中", vi: "Đài Trung", th: "ไถจง" }),
  },
  {
    id: "tainan",
    country: "TW",
    latitude: 22.9999,
    longitude: 120.227,
    timezone: "Asia/Taipei",
    names: names("Tainan", { "zh-TW": "台南", vi: "Đài Nam", th: "ไถหนาน" }),
  },
  {
    id: "kaohsiung",
    country: "TW",
    latitude: 22.6273,
    longitude: 120.3014,
    timezone: "Asia/Taipei",
    names: names("Kaohsiung", { "zh-TW": "高雄", vi: "Cao Hùng", th: "เกาสยง" }),
  },
  {
    id: "hualien",
    country: "TW",
    latitude: 23.9739,
    longitude: 121.6015,
    timezone: "Asia/Taipei",
    names: names("Hualien", { "zh-TW": "花蓮", vi: "Hoa Liên", th: "ฮวาเหลียน" }),
  },
  {
    id: "hanoi",
    country: "VN",
    latitude: 21.0285,
    longitude: 105.8542,
    timezone: "Asia/Ho_Chi_Minh",
    names: names("Hanoi", { "zh-TW": "河內", vi: "Hà Nội", th: "ฮานอย" }),
  },
  {
    id: "hai-phong",
    country: "VN",
    latitude: 20.8449,
    longitude: 106.6881,
    timezone: "Asia/Ho_Chi_Minh",
    names: names("Hai Phong", { "zh-TW": "海防", vi: "Hải Phòng", th: "ไฮฟอง" }),
  },
  {
    id: "hue",
    country: "VN",
    latitude: 16.4637,
    longitude: 107.5909,
    timezone: "Asia/Ho_Chi_Minh",
    names: names("Hue", { "zh-TW": "順化", vi: "Huế", th: "เว้" }),
  },
  {
    id: "da-nang",
    country: "VN",
    latitude: 16.0544,
    longitude: 108.2022,
    timezone: "Asia/Ho_Chi_Minh",
    names: names("Da Nang", { "zh-TW": "峴港", vi: "Đà Nẵng", th: "ดานัง" }),
  },
  {
    id: "ho-chi-minh",
    country: "VN",
    latitude: 10.8231,
    longitude: 106.6297,
    timezone: "Asia/Ho_Chi_Minh",
    names: names("Ho Chi Minh City", {
      "zh-TW": "胡志明市",
      vi: "TP. Hồ Chí Minh",
      id: "Kota Ho Chi Minh",
      th: "โฮจิมินห์",
    }),
  },
  {
    id: "can-tho",
    country: "VN",
    latitude: 10.0452,
    longitude: 105.7469,
    timezone: "Asia/Ho_Chi_Minh",
    names: names("Can Tho", { "zh-TW": "芹苴", vi: "Cần Thơ", th: "กานเทอ" }),
  },
  {
    id: "medan",
    country: "ID",
    latitude: 3.5952,
    longitude: 98.6722,
    timezone: "Asia/Jakarta",
    names: names("Medan", { "zh-TW": "棉蘭", th: "เมดัน" }),
  },
  {
    id: "jakarta",
    country: "ID",
    latitude: -6.2088,
    longitude: 106.8456,
    timezone: "Asia/Jakarta",
    names: names("Jakarta", { "zh-TW": "雅加達", th: "จาการ์ตา" }),
  },
  {
    id: "bandung",
    country: "ID",
    latitude: -6.9175,
    longitude: 107.6191,
    timezone: "Asia/Jakarta",
    names: names("Bandung", { "zh-TW": "萬隆", th: "บันดุง" }),
  },
  {
    id: "yogyakarta",
    country: "ID",
    latitude: -7.7956,
    longitude: 110.3695,
    timezone: "Asia/Jakarta",
    names: names("Yogyakarta", { "zh-TW": "日惹", th: "ยอกยาการ์ตา" }),
  },
  {
    id: "surabaya",
    country: "ID",
    latitude: -7.2575,
    longitude: 112.7521,
    timezone: "Asia/Jakarta",
    names: names("Surabaya", { "zh-TW": "泗水", th: "สุราบายา" }),
  },
  {
    id: "denpasar",
    country: "ID",
    latitude: -8.6705,
    longitude: 115.2126,
    timezone: "Asia/Makassar",
    names: names("Denpasar (Bali)", { "zh-TW": "登帕薩（峇里）", id: "Denpasar (Bali)", th: "เดนปาซาร์ (บาหลี)" }),
  },
  {
    id: "makassar",
    country: "ID",
    latitude: -5.1477,
    longitude: 119.4327,
    timezone: "Asia/Makassar",
    names: names("Makassar", { "zh-TW": "望加錫", th: "มากัสซาร์" }),
  },
  {
    id: "chiang-mai",
    country: "TH",
    latitude: 18.7883,
    longitude: 98.9853,
    timezone: "Asia/Bangkok",
    names: names("Chiang Mai", { "zh-TW": "清邁", th: "เชียงใหม่" }),
  },
  {
    id: "khon-kaen",
    country: "TH",
    latitude: 16.4419,
    longitude: 102.836,
    timezone: "Asia/Bangkok",
    names: names("Khon Kaen", { "zh-TW": "孔敬", th: "ขอนแก่น" }),
  },
  {
    id: "bangkok",
    country: "TH",
    latitude: 13.7563,
    longitude: 100.5018,
    timezone: "Asia/Bangkok",
    names: names("Bangkok", { "zh-TW": "曼谷", th: "กรุงเทพฯ" }),
  },
  {
    id: "pattaya",
    country: "TH",
    latitude: 12.9236,
    longitude: 100.8825,
    timezone: "Asia/Bangkok",
    names: names("Pattaya", { "zh-TW": "芭達雅", th: "พัทยา" }),
  },
  {
    id: "phuket",
    country: "TH",
    latitude: 7.8804,
    longitude: 98.3923,
    timezone: "Asia/Bangkok",
    names: names("Phuket", { "zh-TW": "普吉", th: "ภูเก็ต" }),
  },
  {
    id: "hat-yai",
    country: "TH",
    latitude: 7.0084,
    longitude: 100.4767,
    timezone: "Asia/Bangkok",
    names: names("Hat Yai", { "zh-TW": "合艾", th: "หาดใหญ่" }),
  },
  {
    id: "baguio",
    country: "PH",
    latitude: 16.4023,
    longitude: 120.596,
    timezone: "Asia/Manila",
    names: names("Baguio", { "zh-TW": "碧瑤", th: "บาเกียว" }),
  },
  {
    id: "quezon-city",
    country: "PH",
    latitude: 14.676,
    longitude: 121.0437,
    timezone: "Asia/Manila",
    names: names("Quezon City", { "zh-TW": "奎松市", tl: "Lungsod Quezon", th: "เกซอนซิตี" }),
  },
  {
    id: "manila",
    country: "PH",
    latitude: 14.5995,
    longitude: 120.9842,
    timezone: "Asia/Manila",
    names: names("Manila", { "zh-TW": "馬尼ลา", tl: "Maynila", th: "มะนิลา" }),
  },
  {
    id: "iloilo",
    country: "PH",
    latitude: 10.7202,
    longitude: 122.5621,
    timezone: "Asia/Manila",
    names: names("Iloilo", { "zh-TW": "伊洛伊洛", th: "อีโลอิโล" }),
  },
  {
    id: "cebu",
    country: "PH",
    latitude: 10.3157,
    longitude: 123.8854,
    timezone: "Asia/Manila",
    names: names("Cebu City", { "zh-TW": "宿霧", tl: "Cebu", th: "เซบู" }),
  },
  {
    id: "davao",
    country: "PH",
    latitude: 7.1907,
    longitude: 125.4553,
    timezone: "Asia/Manila",
    names: names("Davao City", { "zh-TW": "達沃", tl: "Davao", th: "ดาเวา" }),
  },
];

const PLACE_BY_ID = new Map(WEATHER_PLACES.map((place) => [place.id, place]));

export const DEFAULT_WEATHER_PLACE = PLACE_BY_ID.get(DEFAULT_WEATHER_PLACE_ID)!;
export const TAIPEI_LATITUDE = DEFAULT_WEATHER_PLACE.latitude;
export const TAIPEI_LONGITUDE = DEFAULT_WEATHER_PLACE.longitude;

export function getWeatherPlace(id: string): WeatherPlace {
  return PLACE_BY_ID.get(id) ?? DEFAULT_WEATHER_PLACE;
}

export function placesForCountry(country: WeatherCountry): WeatherPlace[] {
  return WEATHER_PLACES.filter((place) => place.country === country);
}

export function buildOpenMeteoUrl(place: WeatherPlace = DEFAULT_WEATHER_PLACE): string {
  const url = new URL(OPEN_METEO_BASE_URL);
  url.searchParams.set("latitude", String(place.latitude));
  url.searchParams.set("longitude", String(place.longitude));
  url.searchParams.set("current", OPEN_METEO_CURRENT);
  url.searchParams.set("timezone", place.timezone);
  return url.toString();
}

export function buildOpenMeteoDailyUrl(
  place: WeatherPlace = DEFAULT_WEATHER_PLACE,
  pastDays = WEATHER_SERIES_PAST_DAYS,
): string {
  const url = new URL(OPEN_METEO_BASE_URL);
  url.searchParams.set("latitude", String(place.latitude));
  url.searchParams.set("longitude", String(place.longitude));
  url.searchParams.set("daily", OPEN_METEO_DAILY);
  url.searchParams.set("timezone", place.timezone);
  url.searchParams.set("past_days", String(pastDays));
  url.searchParams.set("forecast_days", "1");
  return url.toString();
}

export type OpenMeteoCurrent = {
  time?: string;
  temperature_2m?: number;
  relative_humidity_2m?: number;
  apparent_temperature?: number;
  wind_speed_10m?: number;
};

export type OpenMeteoCurrentUnits = {
  temperature_2m?: string;
  relative_humidity_2m?: string;
  apparent_temperature?: string;
  wind_speed_10m?: string;
};

export type OpenMeteoDaily = {
  time?: string[];
  temperature_2m_max?: number[];
  temperature_2m_min?: number[];
  temperature_2m_mean?: number[];
};

export type OpenMeteoDailyUnits = {
  temperature_2m_max?: string;
  temperature_2m_min?: string;
  temperature_2m_mean?: string;
};

export type OpenMeteoForecast = {
  timezone?: string;
  current?: OpenMeteoCurrent;
  current_units?: OpenMeteoCurrentUnits;
  daily?: OpenMeteoDaily;
  daily_units?: OpenMeteoDailyUnits;
};

export type WeatherDay = {
  date: string;
  min: number;
  max: number;
  mean: number;
  unit: string;
};

export const OPEN_METEO_DAILY = "temperature_2m_max,temperature_2m_min,temperature_2m_mean";
export const WEATHER_SERIES_PAST_DAYS = 6;

export type CurrentWeather = {
  temperature: number;
  humidity: number;
  apparentTemperature: number;
  windSpeed: number;
  temperatureUnit: string;
  humidityUnit: string;
  apparentUnit: string;
  windUnit: string;
  observedAt: string | null;
  timezone: string;
};

function finiteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function parseCurrentWeather(
  payload: OpenMeteoForecast,
  fallbackTimezone = OPEN_METEO_TIMEZONE,
): CurrentWeather | null {
  const current = payload.current;
  if (!current) return null;
  const temperature = finiteNumber(current.temperature_2m);
  const humidity = finiteNumber(current.relative_humidity_2m);
  const apparentTemperature = finiteNumber(current.apparent_temperature);
  const windSpeed = finiteNumber(current.wind_speed_10m);
  if (
    temperature === null ||
    humidity === null ||
    apparentTemperature === null ||
    windSpeed === null
  ) {
    return null;
  }
  const units = payload.current_units ?? {};
  return {
    temperature,
    humidity,
    apparentTemperature,
    windSpeed,
    temperatureUnit: units.temperature_2m || "°C",
    humidityUnit: units.relative_humidity_2m || "%",
    apparentUnit: units.apparent_temperature || "°C",
    windUnit: units.wind_speed_10m || "km/h",
    observedAt: current.time ?? null,
    timezone: payload.timezone || fallbackTimezone,
  };
}

export function parseDailyWeatherSeries(payload: OpenMeteoForecast): WeatherDay[] {
  const daily = payload.daily;
  if (!daily?.time?.length) return [];
  const unit = payload.daily_units?.temperature_2m_mean || "°C";
  const days: WeatherDay[] = [];
  for (let i = 0; i < daily.time.length; i += 1) {
    const date = daily.time[i];
    const min = finiteNumber(daily.temperature_2m_min?.[i]);
    const max = finiteNumber(daily.temperature_2m_max?.[i]);
    const mean = finiteNumber(daily.temperature_2m_mean?.[i]);
    if (!date || min === null || max === null || mean === null) continue;
    days.push({ date, min, max, mean, unit });
  }
  return days;
}

export async function fetchTaipeiWeatherSeries(signal?: AbortSignal): Promise<WeatherDay[]> {
  const response = await fetch(buildOpenMeteoDailyUrl(), { cache: "no-store", signal });
  if (!response.ok) throw new Error(`Open-Meteo ${response.status}`);
  const payload = (await response.json()) as OpenMeteoForecast;
  return parseDailyWeatherSeries(payload);
}

export function formatWeatherValue(value: number, unit: string, digits = 1): string {
  const rounded =
    digits === 0 || Number.isInteger(value) ? String(Math.round(value)) : value.toFixed(digits);
  if (unit.startsWith("°") || unit === "%") return `${rounded}${unit}`;
  return `${rounded} ${unit}`;
}

function timeZoneOffsetMs(date: Date, timeZone: string): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour12: false,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour) % 24,
    Number(parts.minute),
    Number(parts.second),
  );
  return asUtc - date.getTime();
}

/** Parse Open-Meteo's timezone-naive `current.time` (e.g. 2026-12-21T11:45) in `timeZone`. */
export function dateFromOpenMeteoTime(observedAt: string, timeZone: string): Date | null {
  const match = observedAt.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!match) return null;
  const utcGuess = Date.UTC(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    Number(match[6] ?? 0),
  );
  let date = new Date(utcGuess);
  date = new Date(utcGuess - timeZoneOffsetMs(date, timeZone));
  return new Date(utcGuess - timeZoneOffsetMs(date, timeZone));
}

export function formatClock(date: Date, timeZone = DISPLAY_TIMEZONE, locale = "en"): string {
  return new Intl.DateTimeFormat(locale === "zh-TW" ? "zh-TW" : locale, {
    timeZone,
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZoneName: "short",
  }).format(date);
}

export function formatObservedClock(
  observedAt: string | null,
  sourceTimezone: string,
  locale = "en",
  displayTimezone = DISPLAY_TIMEZONE,
): string | null {
  if (!observedAt) return null;
  const date = dateFromOpenMeteoTime(observedAt, sourceTimezone);
  if (!date) return `${observedAt.replace("T", " ")} ${sourceTimezone}`;
  return formatClock(date, displayTimezone, locale);
}
