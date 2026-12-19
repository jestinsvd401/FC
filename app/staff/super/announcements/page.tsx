"use client";

import { AnnouncementManager } from "@/components/staff/AnnouncementManager";
import { SuperHubNav } from "@/components/staff/SuperHubNav";

export default function SuperAnnouncementsPage() {
  return (
    <div className="space-y-4">
      <SuperHubNav />
      <AnnouncementManager allowHero />
    </div>
  );
}
