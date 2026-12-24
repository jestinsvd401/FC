import assert from "node:assert/strict";
import { test } from "node:test";
import { parseGuideContent } from "./guide-content";
import { attachHomeCountryResources, homeCountryGuides } from "./home-country";
import {
  HOME_COUNTRY_TOPICS,
  allHomeCountryResources,
  homeCountryResources,
} from "./home-country-resources";

const COUNTRIES = ["id", "vn", "ph", "th"] as const;

test("each home-country topic has official https documents for every country", () => {
  for (const country of COUNTRIES) {
    for (const topic of HOME_COUNTRY_TOPICS) {
      const resources = homeCountryResources(country, topic);
      assert.ok(resources.length > 0, `${country}/${topic} should have documents`);
      for (const resource of resources) {
        assert.ok(resource.url.startsWith("https://"), resource.url);
        assert.ok(resource.title.length > 8, resource.title);
        assert.ok(resource.publisher.length > 3, resource.publisher);
      }
    }
  }
});

test("catalog home guides store the same documents on each FAQ", () => {
  const english = homeCountryGuides().filter((guide) => guide.language === "en");
  assert.equal(english.length, 4);
  for (const guide of english) {
    const parsed = parseGuideContent(guide.content);
    assert.ok(parsed && parsed.kind === "home");
    for (const faq of parsed.faqs) {
      const expected = homeCountryResources(parsed.country, faq.topic);
      assert.deepEqual(faq.resources, expected);
    }
  }
});

test("stale database JSON still receives attached documents", () => {
  const attached = attachHomeCountryResources({
    id: "home-ph-en",
    category: "HOME_COUNTRY",
    language: "en",
    title: "Philippines",
    imageUrl: "ph",
    content: JSON.stringify({
      kind: "home",
      country: "ph",
      countryName: "Philippines",
      faqs: [
        {
          topic: "eldercare",
          question: "How can I support parents in the Philippines?",
          answer: "PhilHealth and OSCA help seniors.",
        },
      ],
    }),
  });
  const parsed = parseGuideContent(attached.content);
  assert.ok(parsed && parsed.kind === "home");
  assert.ok((parsed.faqs[0].resources?.length ?? 0) >= 3);
  assert.ok(parsed.faqs[0].resources?.some((item) => item.url.includes("philhealth.gov.ph")));
});

test("resource catalog uses unique public URLs", () => {
  const urls = allHomeCountryResources().map((item) => item.url);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(urls.length >= 20);
});
