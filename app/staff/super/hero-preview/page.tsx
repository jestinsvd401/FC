"use client";

import { SuperHubNav } from "@/components/staff/SuperHubNav";
import { ScrollExpansionHeroDemo } from "@/components/ui/scroll-expansion-hero-demo";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function HeroPreviewPage() {
  const { dictionary } = useLanguage();

  return (
    <div className="space-y-4">
      <SuperHubNav />
      <h1 className="px-1 text-2xl font-black">{dictionary.admin.setHero}</h1>
      <ScrollExpansionHeroDemo />
    </div>
  );
}
