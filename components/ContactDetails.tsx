import { HELPDESK_CONTACT } from "@/lib/helpdesk-contact";

export function ContactDetails({ heading }: { heading?: string }) {
  const c = HELPDESK_CONTACT;
  return (
    <section className="rounded-2xl border-4 border-zinc-950 bg-white p-4 text-zinc-950 shadow-[4px_4px_0_#09090b]">
      {heading ? <h2 className="text-xl font-black">{heading}</h2> : null}
      <p className="mt-1 text-lg font-black">{c.name}</p>
      <p className="text-sm font-bold">{c.hours}</p>
      <ul className="mt-3 space-y-2 text-sm font-semibold">
        <li>
          <a href={`tel:${c.phoneTel}`} className="underline decoration-4 underline-offset-2">
            {c.phoneDisplay}
          </a>
        </li>
        <li>
          <a href={`mailto:${c.email}`} className="break-all underline decoration-4 underline-offset-2">
            {c.email}
          </a>
        </li>
        <li>{c.address}</li>
      </ul>
    </section>
  );
}
