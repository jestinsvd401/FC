import { HELPDESK_CONTACT } from "@/lib/helpdesk-contact";

export function SiteFooter({ className = "mt-8" }: { className?: string }) {
  const c = HELPDESK_CONTACT;
  return (
    <footer
      className={`border-t-4 border-zinc-950 bg-zinc-950 px-3 py-5 pr-20 text-amber-300 sm:pr-3 ${className}`}
    >
      <div className="mx-auto max-w-3xl space-y-1 text-sm font-semibold">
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
