import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CSV_COLUMNS,
  DATA_GOV_TW_DATASET_URL,
  DEFAULT_HEALTH_CITY_ID,
  DEFAULT_HEALTH_KIND,
  HEALTH_LIST_LIMIT,
  HEALTH_REFRESH_MS,
  HEALTH_REVALIDATE_SECONDS,
  NHI_CSV_URL,
  NHI_RESOURCE_ID,
  addressInCity,
  buildHealthInstitutionsApiUrl,
  classifyHealthKind,
  filterHealthInstitutions,
  foldHealthText,
  formatHealthPhone,
  formatHealthShowing,
  getHealthCity,
  paginateHealthInstitutions,
  parseHealthInstitutionsCsv,
} from "./health-institutions";

const SAMPLE_CSV = `\uFEFF${CSV_COLUMNS.id},${CSV_COLUMNS.attrName},${CSV_COLUMNS.name},${CSV_COLUMNS.address},${CSV_COLUMNS.telArea},${CSV_COLUMNS.tel},${CSV_COLUMNS.contractType},${CSV_COLUMNS.typeCode},${CSV_COLUMNS.closedOn}
0101090517,部立及直轄市立醫院,臺北市立聯合醫院,臺北市大同區鄭州路１４５號,02,25553000,2,01,
2311010010,衛生所,基隆市中正區衛生所,基隆市中正區中正路２３６號２樓,02,24621632,4,08,
2317010010,衛生所,新北市板橋區衛生所,新北市板橋區府中路２９號,02,29686960,4,08,
closed-1,衛生所,已歇業衛生所,新北市板橋區測試路１號,02,11111111,4,08,20240101
taipei-clinic,部立及直轄市立診所,臺北市立聯合醫院附設大同門診部,臺北市大同區昌吉街５２號,02,25553000,4,08,
west-clinic,私立西醫診所,大同診所,臺北市大同區民生西路１０號,02,25550000,4,08,
pharmacy,其他,大同藥局,臺北市大同區南京西路１號,02,25551111,5,01,
home-care,其他,新北市板橋區衛生所附設居家護理所,新北市板橋區府中路２９號,02,29680000,6,01,
`;

test("data.gov.tw dataset and NHI CSV URLs need no API key", () => {
  assert.equal(DATA_GOV_TW_DATASET_URL, "https://data.gov.tw/dataset/168341");
  assert.match(NHI_CSV_URL, /rId=A21030000I-D2100G-001/);
  assert.equal(NHI_RESOURCE_ID, "A21030000I-D2100G-001");
  assert.equal(new URL(NHI_CSV_URL).searchParams.get("key"), null);
  assert.equal(HEALTH_REFRESH_MS, 7 * 24 * 60 * 60 * 1000);
  assert.equal(HEALTH_REVALIDATE_SECONDS, 7 * 24 * 60 * 60);
});

test("Taipei is the default city and health centers the default kind", () => {
  assert.equal(DEFAULT_HEALTH_CITY_ID, "taipei");
  assert.equal(DEFAULT_HEALTH_KIND, "center");
  assert.equal(getHealthCity("taipei").prefix, "臺北市");
  assert.equal(getHealthCity("unknown").id, "taipei");
});

test("parseHealthInstitutionsCsv skips closed rows and pharmacies", () => {
  const items = parseHealthInstitutionsCsv(SAMPLE_CSV);
  const ids = items.map((item) => item.id);
  assert.deepEqual(ids.sort(), [
    "0101090517",
    "2311010010",
    "2317010010",
    "taipei-clinic",
    "west-clinic",
  ]);
  assert.equal(items.find((item) => item.id === "closed-1"), undefined);
  assert.equal(items.find((item) => item.id === "pharmacy"), undefined);
  assert.equal(items.find((item) => item.id === "home-care"), undefined);
});

test("Taipei 衛生所 replacements and New Taipei health centers classify as centers", () => {
  assert.equal(classifyHealthKind("衛生所", "新北市板橋區衛生所", "4"), "center");
  assert.equal(
    classifyHealthKind("部立及直轄市立診所", "臺北市立聯合醫院附設大同門診部", "4"),
    "center",
  );
  assert.equal(classifyHealthKind("其他", "新北市板橋區衛生所附設居家護理所", "6"), null);
  assert.equal(classifyHealthKind("其他", "新北市三芝區衛生所附設物理治療所", "A"), null);
  assert.equal(classifyHealthKind("部立及直轄市立醫院", "臺北市立聯合醫院", "2"), "hospital");
  assert.equal(classifyHealthKind("私立西醫診所", "大同診所", "4"), "clinic");
});

test("city filter matches 台/臺 and does not mix 新竹市 with 新竹縣", () => {
  const hsinchuCity = getHealthCity("hsinchu-city");
  const hsinchuCounty = getHealthCity("hsinchu-county");
  assert.equal(addressInCity("新竹市東區中央路１號", hsinchuCity), true);
  assert.equal(addressInCity("新竹縣竹北市光明六路１號", hsinchuCity), false);
  assert.equal(addressInCity("新竹縣竹北市光明六路１號", hsinchuCounty), true);
  assert.equal(addressInCity("台北市大同區昌吉街５２號", getHealthCity("taipei")), true);
  assert.equal(foldHealthText("台中市西屯區台灣大道１號").startsWith("臺中市"), true);
});

test("filterHealthInstitutions lists nearby centers then search hits", () => {
  const items = parseHealthInstitutionsCsv(SAMPLE_CSV);
  const taipeiCenters = filterHealthInstitutions(items, { cityId: "taipei", kind: "center" });
  assert.equal(taipeiCenters.length, 1);
  assert.equal(taipeiCenters[0].id, "taipei-clinic");
  const taipeiAll = filterHealthInstitutions(items, { cityId: "taipei", kind: "all" });
  assert.deepEqual(
    taipeiAll.map((item) => item.kind),
    ["center", "hospital", "clinic"],
  );
  const datong = filterHealthInstitutions(items, { cityId: "taipei", kind: "all", q: "大同" });
  assert.ok(datong.length >= 2);
  const newTaipei = filterHealthInstitutions(items, { cityId: "new-taipei", kind: "center" });
  assert.equal(newTaipei.length, 1);
  assert.match(newTaipei[0].name, /板橋/);
});

test("phone, maps, pagination, and API URL stay client-safe", () => {
  const { phone, telHref } = formatHealthPhone("02", "25553000");
  assert.equal(phone, "(02) 25553000");
  assert.equal(telHref, "tel:+886225553000");
  const page = paginateHealthInstitutions(
    Array.from({ length: 40 }, (_, index) => ({
      id: String(index),
      name: `Clinic ${index}`,
      address: "臺北市",
      phone: "",
      telHref: "",
      attrName: "私立西醫診所",
      kind: "clinic" as const,
      mapsHref: "",
    })),
  );
  assert.equal(page.items.length, HEALTH_LIST_LIMIT);
  assert.equal(page.total, 40);
  assert.equal(
    buildHealthInstitutionsApiUrl({ cityId: "taichung", kind: "hospital", q: "中山" }),
    "/api/health-institutions?city=taichung&kind=hospital&q=%E4%B8%AD%E5%B1%B1",
  );
  assert.equal(formatHealthShowing("Showing {shown} of {total}", 24, 80), "Showing 24 of 80");
});
