type Section = {
  id: string;
  title: string;
  body: string;
};

export function OrgPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: Section[];
}) {
  return (
    <div className="space-y-4">
      <header className="rounded-2xl border-4 border-zinc-950 bg-zinc-950 p-5 text-amber-300 shadow-[4px_4px_0_#09090b]">
        <h1 className="text-3xl font-black tracking-tight">{title}</h1>
        <p className="mt-2 text-base font-semibold leading-snug text-white">{intro}</p>
      </header>
      {sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          className="scroll-mt-36 rounded-2xl border-4 border-zinc-950 bg-white p-5"
        >
          <h2 className="text-2xl font-black">{section.title}</h2>
          <p className="mt-2 text-base font-semibold leading-relaxed">{section.body}</p>
        </section>
      ))}
    </div>
  );
}
