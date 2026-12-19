"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { AnnouncementMedia } from "@/components/ui/AnnouncementMedia";
import { sortNewsChronological } from "@/lib/news-order";
import type { AnnouncementRecord } from "@/types/support";

export default function NewsPage() {
  const { dictionary, locale } = useLanguage();
  const [items, setItems] = useState<AnnouncementRecord[]>([]);

  useEffect(() => {
    void fetch(`/api/announcements?language=${locale}`)
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: { items?: AnnouncementRecord[] }) => setItems(data.items ?? []))
      .catch(() => setItems([]));
  }, [locale]);

  const published = sortNewsChronological(items.filter((item) => item.published));

  return (
    <div className="space-y-4">
      <header className="rounded-2xl border-4 border-zinc-950 bg-zinc-950 p-5 text-amber-300 shadow-[4px_4px_0_#09090b]">
        <h1 className="text-3xl font-black tracking-tight">{dictionary.org.news}</h1>
        <p className="mt-2 text-base font-semibold leading-snug text-white">
          Updates from the migrant program: service changes, worker stories, and rest-day events that stay public and safe to share.
        </p>
      </header>
      <section id="latest" className="scroll-mt-36 space-y-3">
        <h2 className="text-2xl font-black">{dictionary.org.latestNews}</h2>
        {published.length === 0 ? (
          <p className="rounded-2xl border-4 border-zinc-950 bg-white p-5 font-semibold">
            Migrant Helpdesk is live with language-first visit flows, anonymous Medical / Legal / Counselor chat, and Home banners that staff can publish without a code release.
          </p>
        ) : (
          published.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border-4 border-zinc-950 bg-white p-5 shadow-[4px_4px_0_#09090b]"
            >
              <h3 className="text-xl font-black">{item.title}</h3>
              <p className="mt-2 text-base font-semibold leading-relaxed">{item.body}</p>
              <AnnouncementMedia item={item} />
            </article>
          ))
        )}
      </section>
      <section id="stories" className="scroll-mt-36 rounded-2xl border-4 border-zinc-950 bg-white p-5">
        <h2 className="text-2xl font-black">{dictionary.org.stories}</h2>
        <p className="mt-2 text-base font-semibold leading-relaxed">
          Workers use the desk to check overtime questions, find clinics with interpreters, and join vetted rest-day circles. Names stay off the chat record unless a person chooses to share them with admitted staff.
        </p>
      </section>
      <section id="publications" className="scroll-mt-36 rounded-2xl border-4 border-zinc-950 bg-white p-5">
        <h2 className="text-2xl font-black">{dictionary.org.publications}</h2>
        <p className="mt-2 text-base font-semibold leading-relaxed">
          Briefings and leaflets Super Admin can attach as Document links in the navigation menu. Public visitors open PDFs in a new tab or download them.
        </p>
      </section>
      <section id="events" className="scroll-mt-36 rounded-2xl border-4 border-zinc-950 bg-white p-5">
        <h2 className="text-2xl font-black">{dictionary.org.events}</h2>
        <p className="mt-2 text-base font-semibold leading-relaxed">
          Community events listed in the helpdesk are vetted meetups — park picnics, cooking groups, and daylight trails. Hosts use aliases. Check Community on Home for current dates and cities.
        </p>
      </section>
    </div>
  );
}
