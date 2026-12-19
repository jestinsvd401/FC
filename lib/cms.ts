import { isMissingDatabase } from "@/lib/db-errors";
import { DEFAULT_HERO_VIDEO, HERO_BODY, HERO_POST_ID, HERO_TITLE } from "@/lib/hero";
import { COMMUNITY_EVENTS, COMMUNITY_GROUPS } from "@/lib/community-catalog";
import {
  DEFAULT_HOME_ICONS,
  isHomeIconKey,
  type HomeIconKey,
  type HomeIconRecord,
} from "@/lib/home-icons";
import {
  DEFAULT_NAV_ITEMS_EN,
  isNavGroupId,
  isNavLinkKind,
  type NavMenuItemRecord,
} from "@/lib/org-nav";
import { memoryStore, newId } from "@/lib/memory-store";
import { eventCreatedAt, selectSavedNews } from "@/lib/news-order";
import { prisma } from "@/lib/prisma";
import type { AnnouncementRecord, CommunityEvent, CommunityGroup } from "@/types/support";

export type { AnnouncementRecord };

const DEFAULT_ANNOUNCEMENTS: AnnouncementRecord[] = [
  {
    id: "ann-welcome",
    title: "Welcome to Migrant Helpdesk",
    body: "Use the Home icons for emergency numbers, anonymous chat (Medical, Legal, Counselor), health, safety, community groups, and home-country support.",
    language: "all",
    published: true,
    mediaUrl: null,
    mediaKind: null,
    createdAt: "2026-11-30T00:00:00.000Z",
    updatedAt: "2026-11-30T00:00:00.000Z",
  },
];

function stamp() {
  return new Date().toISOString();
}

function mapAnnouncement(row: {
  id: string;
  title: string;
  body: string;
  language: string;
  published: boolean;
  mediaUrl?: string | null;
  mediaKind?: string | null;
  createdAt: Date;
  updatedAt: Date;
}): AnnouncementRecord {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    language: row.language,
    published: row.published,
    mediaUrl: row.mediaUrl ?? null,
    mediaKind: row.mediaKind === "video" || row.mediaKind === "image" ? row.mediaKind : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function asMediaKind(value: string | null | undefined): "image" | "video" | null {
  return value === "video" || value === "image" ? value : null;
}

function mapCommunityEvent(row: {
  id: string;
  title: string;
  when: string;
  city: string;
  host: string;
  spots: number;
  createdAt?: Date | string | null;
  mediaUrl?: string | null;
  mediaKind?: string | null;
}): CommunityEvent {
  return {
    id: row.id,
    title: row.title,
    when: row.when,
    city: row.city,
    host: row.host,
    spots: row.spots,
    createdAt: eventCreatedAt(row),
    mediaUrl: row.mediaUrl ?? null,
    mediaKind: asMediaKind(row.mediaKind),
  };
}

async function listEventMedia() {
  try {
    const rows = await prisma.communityEventMedia.findMany();
    return new Map(rows.map((row) => [row.eventId, { mediaUrl: row.mediaUrl, mediaKind: asMediaKind(row.mediaKind) }]));
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listEventMedia", error);
    return new Map<string, { mediaUrl: string; mediaKind: "image" | "video" | null }>();
  }
}

async function saveEventMedia(
  eventId: string,
  mediaUrl: string | null | undefined,
  mediaKind: "image" | "video" | null | undefined,
) {
  if (mediaUrl === undefined) return;
  try {
    if (!mediaUrl || !mediaKind) {
      await prisma.communityEventMedia.deleteMany({ where: { eventId } });
      return;
    }
    await prisma.communityEventMedia.upsert({
      where: { eventId },
      create: { eventId, mediaUrl, mediaKind },
      update: { mediaUrl, mediaKind },
    });
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("saveEventMedia", error);
  }
}

function withEventMedia(
  event: CommunityEvent,
  media: Map<string, { mediaUrl: string; mediaKind: "image" | "video" | null }>,
): CommunityEvent {
  const attached = media.get(event.id);
  if (!attached) return event;
  return { ...event, mediaUrl: attached.mediaUrl, mediaKind: attached.mediaKind };
}

function mapIcon(row: {
  id: string;
  iconKey: string;
  enabled: boolean;
  href: string;
  labelOverride: string;
  hintOverride: string;
  sortOrder: number;
}): HomeIconRecord | null {
  if (!isHomeIconKey(row.iconKey)) return null;
  return {
    id: row.id,
    iconKey: row.iconKey,
    enabled: row.enabled,
    href: row.href,
    labelOverride: row.labelOverride,
    hintOverride: row.hintOverride,
    sortOrder: row.sortOrder,
  };
}

function defaultIcons(): HomeIconRecord[] {
  return DEFAULT_HOME_ICONS.map((item) => ({ ...item, id: `icon-${item.iconKey}` }));
}

export async function listAnnouncements() {
  try {
    const rows = await prisma.announcement.findMany({
      orderBy: { createdAt: "desc" },
    });
    if (rows.length === 0) {
      await prisma.announcement.createMany({
        data: DEFAULT_ANNOUNCEMENTS.map(({ id, createdAt, updatedAt, ...rest }) => ({
          id,
          ...rest,
        })),
      });
      const seeded = await prisma.announcement.findMany({ orderBy: { createdAt: "desc" } });
      return selectSavedNews(seeded.map(mapAnnouncement));
    }
    return selectSavedNews(rows.map(mapAnnouncement));
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listAnnouncements", error);
    const store = memoryStore();
    if (store.announcements.length === 0) {
      store.announcements = structuredClone(DEFAULT_ANNOUNCEMENTS);
    }
    return selectSavedNews(store.announcements);
  }
}

export async function saveAnnouncement(
  input: {
    id?: string;
    title: string;
    body: string;
    language: string;
    published: boolean;
    mediaUrl?: string | null;
    mediaKind?: "image" | "video" | null;
  },
) {
  const now = stamp();
  const mediaUrl = input.mediaUrl === undefined ? undefined : input.mediaUrl;
  const mediaKind = input.mediaKind === undefined ? undefined : input.mediaKind;
  try {
    if (input.id) {
      const row = await prisma.announcement.update({
        where: { id: input.id },
        data: {
          title: input.title,
          body: input.body,
          language: input.language,
          published: input.published,
          ...(mediaUrl !== undefined ? { mediaUrl } : {}),
          ...(mediaKind !== undefined ? { mediaKind } : {}),
        },
      });
      return { item: mapAnnouncement(row), source: "postgres" as const };
    }
    const row = await prisma.announcement.create({
      data: {
        title: input.title,
        body: input.body,
        language: input.language,
        published: input.published,
        mediaUrl: mediaUrl ?? null,
        mediaKind: mediaKind ?? null,
      },
    });
    return { item: mapAnnouncement(row), source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("saveAnnouncement", error);
    const store = memoryStore();
    if (store.announcements.length === 0) {
      store.announcements = structuredClone(DEFAULT_ANNOUNCEMENTS);
    }
    if (input.id) {
      const existing = store.announcements.find((item) => item.id === input.id);
      if (!existing) return { item: null, source: "catalog" as const };
      existing.title = input.title;
      existing.body = input.body;
      existing.language = input.language;
      existing.published = input.published;
      if (mediaUrl !== undefined) existing.mediaUrl = mediaUrl;
      if (mediaKind !== undefined) existing.mediaKind = mediaKind;
      existing.updatedAt = now;
      return { item: existing, source: "catalog" as const };
    }
    const item: AnnouncementRecord = {
      id: newId(),
      title: input.title,
      body: input.body,
      language: input.language,
      published: input.published,
      mediaUrl: mediaUrl ?? null,
      mediaKind: mediaKind ?? null,
      createdAt: now,
      updatedAt: now,
    };
    store.announcements.unshift(item);
    return { item, source: "catalog" as const };
  }
}

function defaultHeroItem() {
  return {
    id: HERO_POST_ID,
    title: HERO_TITLE,
    body: HERO_BODY,
    language: "all",
    published: true,
    mediaUrl: DEFAULT_HERO_VIDEO,
    mediaKind: "video" as const,
    createdAt: "2026-11-30T00:00:00.000Z",
    updatedAt: "2026-11-30T00:00:00.000Z",
  };
}

function isHeroVideo(item: { published?: boolean; mediaUrl?: string | null; mediaKind?: string | null } | null) {
  return Boolean(item?.published && item.mediaKind === "video" && item.mediaUrl);
}

export async function getHeroMedia() {
  try {
    const row = await prisma.announcement.findUnique({ where: { id: HERO_POST_ID } });
    if (row && isHeroVideo(mapAnnouncement(row))) {
      return { item: mapAnnouncement(row), source: "postgres" as const };
    }
    return { item: defaultHeroItem(), source: "default" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("getHeroMedia", error);
    const item =
      memoryStore().announcements.find(
        (row) => row.id === HERO_POST_ID && isHeroVideo(row),
      ) ?? null;
    return { item: item ?? defaultHeroItem(), source: item ? ("catalog" as const) : ("default" as const) };
  }
}

export async function postHeroMedia(input: { mediaUrl: string; mediaKind: "image" | "video" }) {
  const now = new Date();
  try {
    const row = await prisma.announcement.upsert({
      where: { id: HERO_POST_ID },
      create: {
        id: HERO_POST_ID,
        title: HERO_TITLE,
        body: HERO_BODY,
        language: "all",
        published: true,
        mediaUrl: input.mediaUrl,
        mediaKind: input.mediaKind,
        createdAt: now,
      },
      update: {
        published: true,
        mediaUrl: input.mediaUrl,
        mediaKind: input.mediaKind,
        createdAt: now,
      },
    });
    return { item: mapAnnouncement(row), source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("postHeroMedia", error);
    const store = memoryStore();
    if (store.announcements.length === 0) {
      store.announcements = structuredClone(DEFAULT_ANNOUNCEMENTS);
    }
    const existing = store.announcements.find((item) => item.id === HERO_POST_ID);
    const stampNow = stamp();
    if (existing) {
      existing.mediaUrl = input.mediaUrl;
      existing.mediaKind = input.mediaKind;
      existing.published = true;
      existing.updatedAt = stampNow;
      existing.createdAt = stampNow;
      return { item: existing, source: "catalog" as const };
    }
    const item: AnnouncementRecord = {
      id: HERO_POST_ID,
      title: HERO_TITLE,
      body: HERO_BODY,
      language: "all",
      published: true,
      mediaUrl: input.mediaUrl,
      mediaKind: input.mediaKind,
      createdAt: stampNow,
      updatedAt: stampNow,
    };
    store.announcements.unshift(item);
    return { item, source: "catalog" as const };
  }
}

export async function publishMediaToSite(input: {
  mediaUrl: string;
  mediaKind: "image" | "video";
  filename?: string;
}) {
  const items = await listAnnouncements();
  const already = items.find((item) => item.mediaUrl === input.mediaUrl && item.published);
  if (already) return { feed: already, source: "postgres" as const };
  const stem = (input.filename ?? "").replace(/\.[^.]+$/, "").trim();
  const title = stem.length >= 2 ? stem.slice(0, 160) : "Home update";
  const saved = await saveAnnouncement({
    title,
    body: title,
    language: "all",
    published: true,
    mediaUrl: input.mediaUrl,
    mediaKind: input.mediaKind,
  });
  return { feed: saved.item, source: saved.source };
}

export async function deleteAnnouncement(id: string) {
  try {
    await prisma.announcement.delete({ where: { id } });
    return { ok: true, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("deleteAnnouncement", error);
    const store = memoryStore();
    const before = store.announcements.length;
    store.announcements = store.announcements.filter((item) => item.id !== id);
    return { ok: store.announcements.length < before, source: "catalog" as const };
  }
}

export async function listHomeIcons() {
  try {
    let rows = await prisma.homeIcon.findMany({ orderBy: { sortOrder: "asc" } });
    if (rows.length === 0) {
      await prisma.homeIcon.createMany({
        data: DEFAULT_HOME_ICONS.map((item) => ({
          id: `icon-${item.iconKey}`,
          ...item,
        })),
      });
      rows = await prisma.homeIcon.findMany({ orderBy: { sortOrder: "asc" } });
    }
    return rows.map(mapIcon).filter((item): item is HomeIconRecord => item !== null);
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listHomeIcons", error);
    const store = memoryStore();
    if (store.homeIcons.length === 0) {
      store.homeIcons = defaultIcons();
    }
    return [...store.homeIcons].sort((a, b) => a.sortOrder - b.sortOrder);
  }
}

export async function saveHomeIcon(input: Omit<HomeIconRecord, "id"> & { id?: string }) {
  if (!isHomeIconKey(input.iconKey)) return { item: null, source: "catalog" as const };
  try {
    const data = {
      iconKey: input.iconKey,
      enabled: input.enabled,
      href: input.href,
      labelOverride: input.labelOverride,
      hintOverride: input.hintOverride,
      sortOrder: input.sortOrder,
    };
    const row = input.id
      ? await prisma.homeIcon.update({ where: { id: input.id }, data })
      : await prisma.homeIcon.upsert({
          where: { iconKey: input.iconKey },
          create: { id: `icon-${input.iconKey}`, ...data },
          update: data,
        });
    return { item: mapIcon(row), source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("saveHomeIcon", error);
    const store = memoryStore();
    if (store.homeIcons.length === 0) store.homeIcons = defaultIcons();
    const existing =
      store.homeIcons.find((item) => item.id === input.id) ??
      store.homeIcons.find((item) => item.iconKey === input.iconKey);
    if (!existing) {
      const item: HomeIconRecord = { ...input, iconKey: input.iconKey as HomeIconKey, id: newId() };
      store.homeIcons.push(item);
      return { item, source: "catalog" as const };
    }
    existing.enabled = input.enabled;
    existing.href = input.href;
    existing.labelOverride = input.labelOverride;
    existing.hintOverride = input.hintOverride;
    existing.sortOrder = input.sortOrder;
    return { item: existing, source: "catalog" as const };
  }
}

function mapNavItem(row: {
  id: string;
  groupId: string;
  label: string;
  kind: string;
  target: string;
  sortOrder: number;
  enabled: boolean;
}): NavMenuItemRecord | null {
  if (!isNavGroupId(row.groupId) || !isNavLinkKind(row.kind)) return null;
  return {
    id: row.id,
    groupId: row.groupId,
    label: row.label,
    kind: row.kind,
    target: row.target,
    sortOrder: row.sortOrder,
    enabled: row.enabled,
  };
}

export async function listNavMenu() {
  try {
    let rows = await prisma.navMenuItem.findMany({ orderBy: [{ groupId: "asc" }, { sortOrder: "asc" }] });
    if (rows.length === 0) {
      await prisma.navMenuItem.createMany({
        data: DEFAULT_NAV_ITEMS_EN.map((item) => ({
          id: item.id,
          groupId: item.groupId,
          label: item.label,
          kind: item.kind,
          target: item.target,
          sortOrder: item.sortOrder,
          enabled: item.enabled,
        })),
      });
      rows = await prisma.navMenuItem.findMany({ orderBy: [{ groupId: "asc" }, { sortOrder: "asc" }] });
    }
    return rows.map(mapNavItem).filter((item): item is NavMenuItemRecord => item !== null);
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listNavMenu", error);
    const store = memoryStore();
    if (store.navItems.length === 0) store.navItems = structuredClone(DEFAULT_NAV_ITEMS_EN);
    return [...store.navItems].sort((a, b) => a.groupId.localeCompare(b.groupId) || a.sortOrder - b.sortOrder);
  }
}

export async function saveNavMenuItem(input: Omit<NavMenuItemRecord, "id"> & { id?: string }) {
  if (!isNavGroupId(input.groupId) || !isNavLinkKind(input.kind)) {
    return { item: null, source: "catalog" as const };
  }
  const data = {
    groupId: input.groupId,
    label: input.label,
    kind: input.kind,
    target: input.target,
    sortOrder: input.sortOrder,
    enabled: input.enabled,
  };
  try {
    const row = input.id
      ? await prisma.navMenuItem.update({ where: { id: input.id }, data })
      : await prisma.navMenuItem.create({ data: { id: newId(), ...data } });
    return { item: mapNavItem(row), source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("saveNavMenuItem", error);
    const store = memoryStore();
    if (store.navItems.length === 0) store.navItems = structuredClone(DEFAULT_NAV_ITEMS_EN);
    const existing = input.id ? store.navItems.find((item) => item.id === input.id) : undefined;
    if (!existing) {
      const item: NavMenuItemRecord = { ...input, groupId: input.groupId, kind: input.kind, id: input.id ?? newId() };
      store.navItems.push(item);
      return { item, source: "catalog" as const };
    }
    existing.groupId = input.groupId;
    existing.label = input.label;
    existing.kind = input.kind;
    existing.target = input.target;
    existing.sortOrder = input.sortOrder;
    existing.enabled = input.enabled;
    return { item: existing, source: "catalog" as const };
  }
}

export async function deleteNavMenuItem(id: string) {
  try {
    await prisma.navMenuItem.delete({ where: { id } });
    return { ok: true, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("deleteNavMenuItem", error);
    const store = memoryStore();
    const before = store.navItems.length;
    store.navItems = store.navItems.filter((item) => item.id !== id);
    return { ok: store.navItems.length < before, source: "catalog" as const };
  }
}

export async function listCommunity() {
  try {
    let groups = await prisma.communityGroup.findMany({ orderBy: { name: "asc" } });
    let events = await prisma.communityEvent.findMany({ orderBy: { title: "asc" } });
    if (groups.length === 0) {
      await prisma.communityGroup.createMany({ data: COMMUNITY_GROUPS });
      groups = await prisma.communityGroup.findMany({ orderBy: { name: "asc" } });
    }
    if (events.length === 0) {
      await prisma.communityEvent.createMany({
        data: COMMUNITY_EVENTS.map(({ createdAt: _createdAt, mediaUrl: _mediaUrl, mediaKind: _mediaKind, ...event }) => event),
      });
      events = await prisma.communityEvent.findMany({ orderBy: { title: "asc" } });
    }
    const media = await listEventMedia();
    return {
      groups,
      events: events
        .map(mapCommunityEvent)
        .map((event) => withEventMedia(event, media))
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
      source: "postgres" as const,
    };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("listCommunity", error);
    const store = memoryStore();
    if (store.communityGroups.length === 0) store.communityGroups = structuredClone(COMMUNITY_GROUPS);
    if (store.communityEvents.length === 0) store.communityEvents = structuredClone(COMMUNITY_EVENTS);
    return {
      groups: store.communityGroups,
      events: store.communityEvents.map(mapCommunityEvent).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
      source: "catalog" as const,
    };
  }
}

export async function saveCommunityGroup(input: Omit<CommunityGroup, "id"> & { id?: string }) {
  try {
    const row = input.id
      ? await prisma.communityGroup.update({
          where: { id: input.id },
          data: {
            name: input.name,
            city: input.city,
            interest: input.interest,
            memberCount: input.memberCount,
            vettedBy: input.vettedBy,
          },
        })
      : await prisma.communityGroup.create({
          data: {
            name: input.name,
            city: input.city,
            interest: input.interest,
            memberCount: input.memberCount,
            vettedBy: input.vettedBy,
          },
        });
    return { item: row, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("saveCommunityGroup", error);
    const store = memoryStore();
    if (store.communityGroups.length === 0) store.communityGroups = structuredClone(COMMUNITY_GROUPS);
    if (input.id) {
      const existing = store.communityGroups.find((item) => item.id === input.id);
      if (!existing) return { item: null, source: "catalog" as const };
      Object.assign(existing, {
        name: input.name,
        city: input.city,
        interest: input.interest,
        memberCount: input.memberCount,
        vettedBy: input.vettedBy,
      });
      return { item: existing, source: "catalog" as const };
    }
    const item: CommunityGroup = { ...input, id: newId() };
    store.communityGroups.unshift(item);
    return { item, source: "catalog" as const };
  }
}

export async function deleteCommunityGroup(id: string) {
  try {
    await prisma.communityGroup.delete({ where: { id } });
    return { ok: true, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("deleteCommunityGroup", error);
    const store = memoryStore();
    const before = store.communityGroups.length;
    store.communityGroups = store.communityGroups.filter((item) => item.id !== id);
    return { ok: store.communityGroups.length < before, source: "catalog" as const };
  }
}

export async function saveCommunityEvent(
  input: Omit<CommunityEvent, "id" | "createdAt" | "mediaUrl" | "mediaKind"> & {
    id?: string;
    mediaUrl?: string | null;
    mediaKind?: "image" | "video" | null;
  },
) {
  const mediaUrl = input.mediaUrl === undefined ? undefined : input.mediaUrl;
  const mediaKind = input.mediaKind === undefined ? undefined : input.mediaKind;
  try {
    const row = input.id
      ? await prisma.communityEvent.update({
          where: { id: input.id },
          data: {
            title: input.title,
            when: input.when,
            city: input.city,
            host: input.host,
            spots: input.spots,
          },
        })
      : await prisma.communityEvent.create({
          data: {
            title: input.title,
            when: input.when,
            city: input.city,
            host: input.host,
            spots: input.spots,
          },
        });
    await saveEventMedia(row.id, mediaUrl, mediaKind);
    const media = await listEventMedia();
    return { item: withEventMedia(mapCommunityEvent(row), media), source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("saveCommunityEvent", error);
    const store = memoryStore();
    if (store.communityEvents.length === 0) store.communityEvents = structuredClone(COMMUNITY_EVENTS);
    if (input.id) {
      const existing = store.communityEvents.find((item) => item.id === input.id);
      if (!existing) return { item: null, source: "catalog" as const };
      Object.assign(existing, {
        title: input.title,
        when: input.when,
        city: input.city,
        host: input.host,
        spots: input.spots,
      });
      if (mediaUrl !== undefined) existing.mediaUrl = mediaUrl;
      if (mediaKind !== undefined) existing.mediaKind = mediaKind;
      return { item: mapCommunityEvent(existing), source: "catalog" as const };
    }
    const item: CommunityEvent = {
      ...input,
      id: newId(),
      createdAt: stamp(),
      mediaUrl: mediaUrl ?? null,
      mediaKind: mediaKind ?? null,
    };
    store.communityEvents.unshift(item);
    return { item, source: "catalog" as const };
  }
}

export async function deleteCommunityEvent(id: string) {
  try {
    await prisma.communityEventMedia.deleteMany({ where: { eventId: id } }).catch(() => undefined);
    await prisma.communityEvent.delete({ where: { id } });
    return { ok: true, source: "postgres" as const };
  } catch (error) {
    if (!isMissingDatabase(error)) console.error("deleteCommunityEvent", error);
    const store = memoryStore();
    const before = store.communityEvents.length;
    store.communityEvents = store.communityEvents.filter((item) => item.id !== id);
    return { ok: store.communityEvents.length < before, source: "catalog" as const };
  }
}
