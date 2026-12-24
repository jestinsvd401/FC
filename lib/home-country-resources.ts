import type { HomeCountryCode } from "@/types/support";

export const HOME_COUNTRY_TOPICS = ["eldercare", "remittance", "government"] as const;
export type HomeCountryTopic = (typeof HOME_COUNTRY_TOPICS)[number];

export type HomeCountryResource = {
  title: string;
  url: string;
  publisher: string;
};

const SHARED: Record<HomeCountryTopic, HomeCountryResource[]> = {
  eldercare: [],
  remittance: [
    {
      title: "Legal salary remittance channels (multilingual)",
      url: "https://fw.wda.gov.tw/wda-employer/home/activity/2c95efb395ee04140195ef4334310403",
      publisher: "Taiwan Ministry of Labor · Workforce Development Agency",
    },
    {
      title: "Licensed foreign migrant worker remittance companies",
      url: "https://www.banking.gov.tw/en/home.jsp?id=306&parentpath=0%2C100",
      publisher: "Financial Supervisory Commission · Banking Bureau",
    },
    {
      title: "Regulations governing small-amount remittance for migrant workers",
      url: "https://law.moj.gov.tw/ENG/LawClass/LawAll.aspx?pcode=G0380269",
      publisher: "Laws & Regulations Database of Taiwan (MOJ)",
    },
    {
      title: "Compare licensed remittance prices",
      url: "https://remittanceprices.worldbank.org/",
      publisher: "World Bank · Remittance Prices Worldwide",
    },
  ],
  government: [
    {
      title: "1955 24-hour migrant worker consultation hotline",
      url: "https://www.mol.gov.tw/1607/1632/1640/19077/",
      publisher: "Taiwan Ministry of Labor",
    },
    {
      title: "Foreign workers’ labor rights portal",
      url: "https://fw.wda.gov.tw/",
      publisher: "Taiwan Workforce Development Agency",
    },
  ],
};

const BY_COUNTRY: Record<HomeCountryCode, Record<HomeCountryTopic, HomeCountryResource[]>> = {
  id: {
    eldercare: [
      {
        title: "BPJS Kesehatan (JKN) membership and Care Center 165",
        url: "https://www.bpjs-kesehatan.go.id/",
        publisher: "BPJS Kesehatan · Indonesia",
      },
      {
        title: "ATENSI social rehabilitation, including elderly care",
        url: "https://kemensos.go.id/page/Program-ATENSI",
        publisher: "Kementerian Sosial Republik Indonesia",
      },
    ],
    remittance: [
      {
        title: "Bank Indonesia licensed funds-transfer providers",
        url: "https://www.bi.go.id/en/fungsi-utama/sistem-pembayaran/ritel/kupva-bb-ptd/default.aspx",
        publisher: "Bank Indonesia",
      },
    ],
    government: [
      {
        title: "KDEI Taipei — passports, labor, and protection of Indonesian citizens",
        url: "https://www.kdei-taipei.org/",
        publisher: "Indonesian Economic and Trade Office to Taipei",
      },
      {
        title: "Check social assistance (bansos) eligibility",
        url: "https://cekbansos.kemensos.go.id/",
        publisher: "Kementerian Sosial Republik Indonesia",
      },
    ],
  },
  vn: {
    eldercare: [
      {
        title: "Vietnam Social Security — health and old-age insurance (BHXH / BHYT)",
        url: "https://baohiemxahoi.gov.vn/",
        publisher: "Bảo hiểm xã hội Việt Nam",
      },
      {
        title: "Old-age and health-insurance lookup for families",
        url: "https://vss.gov.vn/english/thebenefits/Pages/old-age.aspx?CateID=159&ItemID=10789",
        publisher: "Vietnam Social Security",
      },
    ],
    remittance: [
      {
        title: "State Bank of Vietnam — payment systems and licensed channels",
        url: "https://www.sbv.gov.vn/",
        publisher: "State Bank of Vietnam",
      },
    ],
    government: [
      {
        title: "Vietnam Economic and Cultural Office in Taipei",
        url: "https://vnoffice-taipei.mofa.gov.vn/",
        publisher: "Ministry of Foreign Affairs of Viet Nam",
      },
    ],
  },
  ph: {
    eldercare: [
      {
        title: "PhilHealth coverage for senior citizens (OSCA enrollment)",
        url: "https://www.philhealth.gov.ph/members/senior/",
        publisher: "Philippine Health Insurance Corporation",
      },
      {
        title: "National Commission of Senior Citizens programs",
        url: "https://www.ncsc.gov.ph/",
        publisher: "National Commission of Senior Citizens",
      },
      {
        title: "DSWD social pension for indigent senior citizens",
        url: "https://kiosk.dswd.gov.ph/?page_id=363",
        publisher: "Department of Social Welfare and Development",
      },
    ],
    remittance: [
      {
        title: "Bangko Sentral ng Pilipinas — money service and remittance rules",
        url: "https://www.bsp.gov.ph/",
        publisher: "Bangko Sentral ng Pilipinas",
      },
    ],
    government: [
      {
        title: "MECO Taipei — consular and welfare services",
        url: "https://www.meco.org.tw/",
        publisher: "Manila Economic and Cultural Office",
      },
      {
        title: "MECO Migrant Workers Office (DMW / OWWA in Taiwan)",
        url: "https://www.meco-labor.org.tw/",
        publisher: "MECO Migrant Workers Office",
      },
      {
        title: "OWWA programs for OFWs and families",
        url: "https://owwa.gov.ph/",
        publisher: "Overseas Workers Welfare Administration",
      },
      {
        title: "SSS membership and contributions for OFWs",
        url: "https://www.sss.gov.ph/ofw-member/",
        publisher: "Social Security System of the Philippines",
      },
    ],
  },
  th: {
    eldercare: [
      {
        title: "Gold Card / Universal Coverage Scheme (NHSO)",
        url: "https://eng.nhso.go.th/",
        publisher: "National Health Security Office of Thailand",
      },
      {
        title: "NHSO elderly and community care updates",
        url: "https://www.nhso.go.th/",
        publisher: "National Health Security Office of Thailand",
      },
    ],
    remittance: [
      {
        title: "Bank of Thailand — licensed payment and transfer system",
        url: "https://www.bot.or.th/",
        publisher: "Bank of Thailand",
      },
    ],
    government: [
      {
        title: "Thailand Trade and Economic Office, Taipei",
        url: "https://tteo.thaiembassy.org/",
        publisher: "Thailand Trade and Economic Office",
      },
    ],
  },
};

export function isHomeCountryTopic(value: string | null | undefined): value is HomeCountryTopic {
  return HOME_COUNTRY_TOPICS.includes(value as HomeCountryTopic);
}

export function isHomeCountryCode(value: string | null | undefined): value is HomeCountryCode {
  return value === "id" || value === "vn" || value === "ph" || value === "th";
}

export function homeCountryResources(
  country: HomeCountryCode,
  topic: string,
): HomeCountryResource[] {
  if (!isHomeCountryTopic(topic)) return [];
  return [...SHARED[topic], ...BY_COUNTRY[country][topic]];
}

export function allHomeCountryResources(): HomeCountryResource[] {
  const seen = new Set<string>();
  const items: HomeCountryResource[] = [];
  for (const topic of HOME_COUNTRY_TOPICS) {
    for (const resource of SHARED[topic]) {
      if (seen.has(resource.url)) continue;
      seen.add(resource.url);
      items.push(resource);
    }
  }
  for (const country of ["id", "vn", "ph", "th"] as const) {
    for (const topic of HOME_COUNTRY_TOPICS) {
      for (const resource of BY_COUNTRY[country][topic]) {
        if (seen.has(resource.url)) continue;
        seen.add(resource.url);
        items.push(resource);
      }
    }
  }
  return items;
}
