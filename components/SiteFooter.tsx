import { HELPDESK_CONTACT } from "@/lib/helpdesk-contact";

export function SiteFooter() {
  const c = HELPDESK_CONTACT;
  return (
    <footer className="mt-8 border-t-4 border-zinc-950 bg-zinc-950 px-3 py-5 text-amber-300">
      <div className="mx-auto max-w-3xl space-y-1 text-sm font-semibold">
        <p className="text-base font-black">{c.name}</p>
        <p>{c.hours}</p>
        <p>
          <a className="underline decoration-2 underline-offset-2" href={`tel:${c.phoneTel}`}>
            {c.phoneDisplay}
          </a>
        </p>
        <p>
          <a className="break-all underline decoration-2 underline-offset-2" href={`mailto:${c.email}`}>
            {c.email}
          </a>
        </p>
        <p className="text-white">{c.address}</p>
      </div>
    </footer>
  );
}
