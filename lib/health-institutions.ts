/**
 * Taiwan medical institutions and local health centers from data.gov.tw.
 *
 * Dataset (no API key):
 *   https://data.gov.tw/dataset/168341
 *   https://data.gov.tw/en/datasets/168341
 * NHI download (CSV, resource A21030000I-D2100G-001):
 *   https://info.nhi.gov.tw/api/iode0000s01/Dataset?rId=A21030000I-D2100G-001
 * NHI API docs (OAS, same dataset):
 *   https://info.nhi.gov.tw/IODE0000/IODE0000S06
 *
 * The CSV is the nationwide NHI contracted list (hospitals, clinics, 衛生所).
 * data.gov.tw datastore `q`/`filters` do not narrow this resource, so we
 * download the file weekly and filter by city on the server. Taipei City
 * replaced 衛生所 with 聯合醫院 district outpatient departments
 * (部立及直轄市立診所); those count as local health centers here.
 */

import type { Locale } from "@/types/i18n";

export const DATA_GOV_TW_DATASET_URL = "https://data.gov.tw/dataset/168341";
export const DATA_GOV_TW_DATASET_EN_URL = "https://data.gov.tw/en/datasets/168341";
export const NHI_API_DOCS_URL = "https://info.nhi.gov.tw/IODE0000/IODE0000S06";
export const NHI_RESOURCE_ID = "A21030000I-D2100G-001";
export const NHI_CSV_URL = `https://info.nhi.gov.tw/api/iode0000s01/Dataset?rId=${NHI_RESOURCE_ID}`;
export const NHI_FETCH_HEADERS = {
  "User-Agent": "MigrantHelpdesk/1.0 (+https://migrant-helpdesk.vercel.app)",
  Accept: "text/csv,application/csv,text/plain,*/*",
} as const;

export const HEALTH_REFRESH_MS = 7 * 24 * 60 * 60 * 1000;
export const HEALTH_REVALIDATE_SECONDS = 7 * 24 * 60 * 60;
export const HEALTH_LIST_LIMIT = 24;
export const DEFAULT_HEALTH_CITY_ID = "taipei";
export const DEFAULT_HEALTH_KIND = "center";

export const CSV_COLUMNS = {
  id: "醫事機構代碼",
  attrName: "權屬別名稱",
  name: "醫事機構名稱",
  address: "機構地址",
  telArea: "電話區域號碼",
  tel: "電話號碼",
  contractType: "特約類別",
  typeCode: "型態別代碼",
  closedOn: "終止合約或歇業日期",
} as const;

export type HealthKind = "center" | "hospital" | "clinic" | "all";

export const HEALTH_KIND_ORDER: HealthKind[] = ["center", "hospital", "clinic", "all"];

export type HealthCity = {
  id: string;
  prefix: string;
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

/** Longest prefixes first so 新竹縣/市 and 嘉義縣/市 do not collide. */
export const HEALTH_CITIES: HealthCity[] = [
  { id: "taipei", prefix: "臺北市", names: names("Taipei", { "zh-TW": "台北市", vi: "Đài Bắc", th: "ไทเป" }) },
  {
    id: "new-taipei",
    prefix: "新北市",
    names: names("New Taipei", { "zh-TW": "新北市", vi: "Tân Bắc", th: "นิวไทเป" }),
  },
  { id: "keelung", prefix: "基隆市", names: names("Keelung", { "zh-TW": "基隆市", vi: "Cơ Long", th: "จีหลง" }) },
  { id: "taoyuan", prefix: "桃園市", names: names("Taoyuan", { "zh-TW": "桃園市", vi: "Đào Viên", th: "เถาหยวน" }) },
  {
    id: "hsinchu-city",
    prefix: "新竹市",
    names: names("Hsinchu City", { "zh-TW": "新竹市", vi: "Tân Trúc (thành)", th: "ซินจู๋ (เมือง)" }),
  },
  {
    id: "hsinchu-county",
    prefix: "新竹縣",
    names: names("Hsinchu County", { "zh-TW": "新竹縣", vi: "Tân Trúc (huyện)", th: "ซินจู๋ (อำเภอ)" }),
  },
  { id: "miaoli", prefix: "苗栗縣", names: names("Miaoli", { "zh-TW": "苗栗縣", vi: "Miêu Lật", th: "เหมียวลี่" }) },
  { id: "taichung", prefix: "臺中市", names: names("Taichung", { "zh-TW": "台中市", vi: "Đài Trung", th: "ไถจง" }) },
  {
    id: "changhua",
    prefix: "彰化縣",
    names: names("Changhua", { "zh-TW": "彰化縣", vi: "Chương Hóa", th: "จางฮว่า" }),
  },
  { id: "nantou", prefix: "南投縣", names: names("Nantou", { "zh-TW": "南投縣", vi: "Nam Đầu", th: "หนานโถว" }) },
  { id: "yunlin", prefix: "雲林縣", names: names("Yunlin", { "zh-TW": "雲林縣", vi: "Vân Lâm", th: "หยุนหลิน" }) },
  {
    id: "chiayi-city",
    prefix: "嘉義市",
    names: names("Chiayi City", { "zh-TW": "嘉義市", vi: "Gia Nghĩa (thành)", th: "เจียอี้ (เมือง)" }),
  },
  {
    id: "chiayi-county",
    prefix: "嘉義縣",
    names: names("Chiayi County", { "zh-TW": "嘉義縣", vi: "Gia Nghĩa (huyện)", th: "เจียอี้ (อำเภอ)" }),
  },
  { id: "tainan", prefix: "臺南市", names: names("Tainan", { "zh-TW": "台南市", vi: "Đài Nam", th: "ไถหนาน" }) },
  {
    id: "kaohsiung",
    prefix: "高雄市",
    names: names("Kaohsiung", { "zh-TW": "高雄市", vi: "Cao Hùng", th: "เกาสยง" }),
  },
  {
    id: "pingtung",
    prefix: "屏東縣",
    names: names("Pingtung", { "zh-TW": "屏東縣", vi: "Bình Đông", th: "ผิงตง" }),
  },
  { id: "yilan", prefix: "宜蘭縣", names: names("Yilan", { "zh-TW": "宜蘭縣", vi: "Nghi Lan", th: "อีหลาน" }) },
  { id: "hualien", prefix: "花蓮縣", names: names("Hualien", { "zh-TW": "花蓮縣", vi: "Hoa Liên", th: "ฮวาเหลียน" }) },
  { id: "taitung", prefix: "臺東縣", names: names("Taitung", { "zh-TW": "台東縣", vi: "Đài Đông", th: "ไถตง" }) },
  { id: "penghu", prefix: "澎湖縣", names: names("Penghu", { "zh-TW": "澎湖縣", vi: "Bành Hồ", th: "เผิงหู" }) },
  { id: "kinmen", prefix: "金門縣", names: names("Kinmen", { "zh-TW": "金門縣", vi: "Kim Môn", th: "จินเหมิน" }) },
  {
    id: "lienchiang",
    prefix: "連江縣",
    names: names("Lienchiang (Matsu)", { "zh-TW": "連江縣（馬祖）", vi: "Liên Giang (Mã Tổ)", th: "เหลียนเจียง (มาจู่)" }),
  },
];

const CITY_BY_ID = new Map(HEALTH_CITIES.map((city) => [city.id, city]));

export const DEFAULT_HEALTH_CITY = CITY_BY_ID.get(DEFAULT_HEALTH_CITY_ID)!;

export type HealthInstitution = {
  id: string;
  name: string;
  address: string;
  phone: string;
  telHref: string;
  attrName: string;
  kind: Exclude<HealthKind, "all">;
  mapsHref: string;
};

export type HealthSnapshot = {
  items: HealthInstitution[];
  fetchedAt: string;
  sourceUpdatedAt: string | null;
};

const HOSPITAL_CONTRACT = new Set(["1", "2", "3"]);

export function getHealthCity(id: string): HealthCity {
  return CITY_BY_ID.get(id) ?? DEFAULT_HEALTH_CITY;
}

export function isHealthKind(value: string): value is HealthKind {
  return HEALTH_KIND_ORDER.includes(value as HealthKind);
}

export function foldHealthText(value: string): string {
  return value
    .replace(/[\uFF10-\uFF19]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0))
    .replace(/台/g, "臺")
    .replace(/\s+/g, "")
    .toLowerCase();
}

export function addressInCity(address: string, city: HealthCity): boolean {
  const folded = foldHealthText(address);
  const prefix = foldHealthText(city.prefix);
  if (folded.startsWith(prefix)) return true;
  if (city.id === "taipei") return folded.startsWith("台北市");
  return false;
}

export function classifyHealthKind(attrName: string, name: string, contractType: string): Exclude<HealthKind, "all"> | null {
  const isCenter =
    attrName === "衛生所" ||
    attrName === "部立及直轄市立診所" ||
    (name.includes("衛生所") && !name.includes("居家護理") && !name.includes("附設"));
  if (isCenter) return "center";
  if (HOSPITAL_CONTRACT.has(contractType)) return "hospital";
  if (contractType === "4") return "clinic";
  return null;
}

export function formatHealthPhone(area: string, number: string): { phone: string; telHref: string } {
  const digits = `${area}${number}`.replace(/\D/g, "");
  const display = area && number ? `(${area}) ${number}` : number || area;
  if (!digits) return { phone: display, telHref: "" };
  const intl = digits.startsWith("0") ? `886${digits.slice(1)}` : digits;
  return { phone: display, telHref: `tel:+${intl}` };
}

export function mapsHrefFor(name: string, address: string): string {
  const query = encodeURIComponent(`${name} ${address}`.trim());
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"') {
      if (inQuotes && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (char === "," && !inQuotes) {
      cells.push(current);
      current = "";
      continue;
    }
    current += char;
  }
  cells.push(current);
  return cells;
}

export function parseHealthInstitutionsCsv(text: string): HealthInstitution[] {
  const raw = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = raw.split("\n").filter((line) => line.trim().length > 0);
  if (lines.length < 2) return [];
  const header = splitCsvLine(lines[0]).map((cell) => cell.trim());
  const indexOf = (column: string) => header.indexOf(column);
  const idIdx = indexOf(CSV_COLUMNS.id);
  const attrIdx = indexOf(CSV_COLUMNS.attrName);
  const nameIdx = indexOf(CSV_COLUMNS.name);
  const addrIdx = indexOf(CSV_COLUMNS.address);
  const areaIdx = indexOf(CSV_COLUMNS.telArea);
  const telIdx = indexOf(CSV_COLUMNS.tel);
  const typeIdx = indexOf(CSV_COLUMNS.contractType);
  const closedIdx = indexOf(CSV_COLUMNS.closedOn);
  if ([idIdx, attrIdx, nameIdx, addrIdx, typeIdx].some((index) => index < 0)) return [];

  const items: HealthInstitution[] = [];
  for (let lineIndex = 1; lineIndex < lines.length; lineIndex += 1) {
    const cells = splitCsvLine(lines[lineIndex]);
    const closedOn = (cells[closedIdx] ?? "").trim();
    if (closedOn) continue;
    const id = (cells[idIdx] ?? "").trim();
    const name = (cells[nameIdx] ?? "").trim();
    const address = (cells[addrIdx] ?? "").trim();
    if (!id || !name || !address) continue;
    const attrName = (cells[attrIdx] ?? "").trim();
    const contractType = (cells[typeIdx] ?? "").trim();
    const kind = classifyHealthKind(attrName, name, contractType);
    if (!kind) continue;
    const { phone, telHref } = formatHealthPhone(cells[areaIdx] ?? "", cells[telIdx] ?? "");
    items.push({
      id,
      name,
      address,
      phone,
      telHref,
      attrName,
      kind,
      mapsHref: mapsHrefFor(name, address),
    });
  }
  return items;
}

export type HealthFilter = {
  cityId?: string;
  kind?: string;
  q?: string;
  limit?: number;
};

const KIND_RANK: Record<Exclude<HealthKind, "all">, number> = {
  center: 0,
  hospital: 1,
  clinic: 2,
};

export function filterHealthInstitutions(
  items: HealthInstitution[],
  filter: HealthFilter = {},
): HealthInstitution[] {
  const city = getHealthCity(filter.cityId ?? DEFAULT_HEALTH_CITY_ID);
  const kind = isHealthKind(filter.kind ?? DEFAULT_HEALTH_KIND) ? filter.kind! : DEFAULT_HEALTH_KIND;
  const query = foldHealthText(filter.q ?? "");
  return items
    .filter((item) => addressInCity(item.address, city))
    .filter((item) => (kind === "all" ? true : item.kind === kind))
    .filter((item) => {
      if (!query) return true;
      return foldHealthText(`${item.name}${item.address}${item.attrName}`).includes(query);
    })
    .sort((a, b) => KIND_RANK[a.kind] - KIND_RANK[b.kind] || a.name.localeCompare(b.name, "zh-Hant"));
}

export function paginateHealthInstitutions(
  items: HealthInstitution[],
  limit = HEALTH_LIST_LIMIT,
): { items: HealthInstitution[]; total: number } {
  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 80) : HEALTH_LIST_LIMIT;
  return { items: items.slice(0, safeLimit), total: items.length };
}

export function buildHealthInstitutionsApiUrl(filter: HealthFilter = {}): string {
  const params = new URLSearchParams();
  params.set("city", filter.cityId ?? DEFAULT_HEALTH_CITY_ID);
  params.set("kind", isHealthKind(filter.kind ?? "") ? filter.kind! : DEFAULT_HEALTH_KIND);
  if (filter.q?.trim()) params.set("q", filter.q.trim());
  if (filter.limit && filter.limit !== HEALTH_LIST_LIMIT) params.set("limit", String(filter.limit));
  return `/api/health-institutions?${params.toString()}`;
}

export function formatHealthShowing(template: string, shown: number, total: number): string {
  return template.replace("{shown}", String(shown)).replace("{total}", String(total));
}
