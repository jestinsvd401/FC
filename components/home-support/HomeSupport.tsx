"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Globe } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { parseGuideContent } from "@/lib/guide-content";
import { homeCountryResources } from "@/lib/home-country-resources";
import type { GuideRecord, HomeGuideContent } from "@/types/catalog";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";

export function HomeSupport() {
  const { dictionary, locale } = useLanguage();
  const [guides, setGuides] = useState<GuideRecord[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [topic, setTopic] = useState<string | null>(null);

  useEffect(() => {
    setTopic(new URLSearchParams(window.location.search).get("topic"));
    const params = new URLSearchParams({
      category: "HOME_COUNTRY",
      language: locale,
    });
    setLoading(true);
    setError(false);
    void fetch(`/api/guides?${params.toString()}`)
      .then((response) => {
        if (!response.ok) throw new Error("guides");
        return response.json() as Promise<{ guides: GuideRecord[] }>;
      })
      .then((data) => setGuides(data.guides ?? []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [locale]);

  const cards = useMemo(
    () =>
      guides
        .map((guide) => {
          const parsed = parseGuideContent(guide.content);
          if (!parsed || parsed.kind !== "home") return null;
          return { guide, parsed };
        })
        .filter((row): row is { guide: GuideRecord; parsed: HomeGuideContent } => row !== null),
    [guides],
  );

  useEffect(() => {
    if (!topic || cards.length === 0) return;
    setOpenId((current) => {
      if (current && cards.some((card) => card.guide.id === current)) return current;
      return cards[0].guide.id;
    });
  }, [topic, cards]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black">{dictionary.homeSupport.title}</h1>
      <p className="text-lg font-semibold">{dictionary.homeSupport.intro}</p>
      {loading ? <CardSkeleton /> : null}
      {error ? <ErrorState message={dictionary.common.error} /> : null}
      {!loading && !error && cards.length === 0 ? (
        <EmptyState title={dictionary.common.noResults} />
      ) : null}
      <ul className="grid gap-4">
        {cards.map(({ guide, parsed }) => (
          <li key={guide.id}>
            <article className="rounded-2xl border-4 border-zinc-950 bg-orange-700 text-white shadow-[4px_4px_0_#09090b]">
              <button
                type="button"
                onClick={() => setOpenId(openId === guide.id ? null : guide.id)}
                className="icon-hover group flex min-h-20 w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left text-2xl font-black"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Globe className="size-8 shrink-0" strokeWidth={2.5} aria-hidden />
                  {parsed.countryName}
                </span>
              </button>
              {openId === guide.id ? (
                <div className="space-y-3 border-t-4 border-zinc-950 bg-white p-4 text-zinc-950">
                  {parsed.faqs
                    .filter((faq) => !topic || faq.topic === topic)
                    .map((faq) => {
                    const resources = homeCountryResources(parsed.country, faq.topic);
                    return (
                    <div
                      key={faq.question}
                      className="rounded-xl border-4 border-zinc-950 p-3"
                    >
                      <p className="text-sm font-black uppercase text-orange-800">
                        {faq.topic === "eldercare"
                          ? dictionary.homeSupport.eldercare
                          : faq.topic === "remittance"
                            ? dictionary.homeSupport.remittance
                            : dictionary.homeSupport.government}
                      </p>
                      <p className="mt-1 text-lg font-black">{faq.question}</p>
                      <p className="mt-1 font-semibold leading-snug">{faq.answer}</p>
                      {resources.length > 0 ? (
                        <div className="mt-3 space-y-2">
                          <p className="text-sm font-black uppercase text-orange-800">
                            {dictionary.homeSupport.officialDocuments}
                          </p>
                          <ul className="space-y-2">
                            {resources.map((resource) => (
                              <li key={resource.url}>
                                <a
                                  href={resource.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex min-h-12 items-center justify-between gap-3 rounded-xl border-4 border-zinc-950 px-3 py-2"
                                >
                                  <span className="min-w-0">
                                    <span className="block font-black leading-snug">{resource.title}</span>
                                    <span className="block text-sm font-semibold text-zinc-700">
                                      {resource.publisher}
                                    </span>
                                  </span>
                                  <span className="flex shrink-0 items-center gap-1 text-sm font-black uppercase">
                                    {dictionary.homeSupport.openDocument}
                                    <ExternalLink className="size-4" strokeWidth={2.5} aria-hidden />
                                  </span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                    );
                  })}
                </div>
              ) : null}
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
