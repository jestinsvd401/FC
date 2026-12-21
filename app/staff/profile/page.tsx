"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { AdmissionStatus } from "@/components/staff/AdmissionStatus";
import { ErrorState } from "@/components/ui/ErrorState";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { LOCALES, LOCALE_LABELS } from "@/types/i18n";

type Profile = {
  email: string;
  displayName: string;
  phone: string;
  organization: string;
  languagePref: string;
  role: string;
  staffStatus: string;
};

export default function StaffProfilePage() {
  const { dictionary } = useLanguage();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetch("/api/auth/me")
      .then((response) => {
        if (!response.ok) throw new Error("me");
        return response.json() as Promise<{ item: Profile }>;
      })
      .then((data) => setProfile(data.item))
      .catch(() => setError(dictionary.common.error))
      .finally(() => setLoading(false));
  }, [dictionary.common.error]);

  async function save() {
    if (!profile) return;
    setError(null);
    setSaved(false);
    const response = await fetch("/api/auth/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: profile.displayName,
        phone: profile.phone,
        organization: profile.organization,
        languagePref: profile.languagePref,
        ...(password ? { password } : {}),
      }),
    });
    if (!response.ok) {
      setError(dictionary.common.error);
      return;
    }
    setPassword("");
    setSaved(true);
  }

  if (loading) return <CardSkeleton />;
  if (error && !profile) return <ErrorState message={error} />;
  if (!profile) return null;

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">{dictionary.staff.updateProfile}</h1>
      <p className="font-black">{profile.role}</p>
      <AdmissionStatus status={profile.staffStatus} />
      {error ? <ErrorState message={error} /> : null}
      {saved ? <p className="font-black text-emerald-800">{dictionary.staff.profileSaved}</p> : null}
      <label className="block text-sm font-black">
        {dictionary.staff.email}
        <input
          value={profile.email}
          readOnly
          className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 bg-zinc-200 px-3 text-lg font-semibold"
        />
      </label>
      <label className="block text-sm font-black">
        {dictionary.staff.displayName}
        <input
          value={profile.displayName}
          onChange={(event) => setProfile({ ...profile, displayName: event.target.value })}
          className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
        />
      </label>
      <label className="block text-sm font-black">
        {dictionary.admin.phone}
        <input
          value={profile.phone}
          onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
          className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
        />
      </label>
      <label className="block text-sm font-black">
        {dictionary.staff.organization}
        <input
          value={profile.organization}
          onChange={(event) => setProfile({ ...profile, organization: event.target.value })}
          className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
        />
      </label>
      <label className="block text-sm font-black">
        {dictionary.staff.language}
        <select
          value={profile.languagePref}
          onChange={(event) => setProfile({ ...profile, languagePref: event.target.value })}
          className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
        >
          {LOCALES.map((item) => (
            <option key={item} value={item}>
              {LOCALE_LABELS[item]}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-black">
        {dictionary.staff.password}
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1 min-h-14 w-full rounded-xl border-4 border-zinc-950 px-3 text-lg font-semibold"
        />
      </label>
      <button
        type="button"
        onClick={() => void save()}
        className="min-h-14 w-full rounded-xl border-4 border-zinc-950 bg-zinc-950 text-lg font-black text-amber-300"
      >
        {dictionary.admin.save}
      </button>
    </div>
  );
}
