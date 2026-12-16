export function Prose({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="stamp mt-1">Last updated {updated}</p>
      <div className="mt-8 space-y-6 text-[15px] leading-relaxed text-ink-2 [&_h2]:mb-2 [&_h2]:font-medium [&_h2]:text-ink">{children}</div>
    </article>
  );
}
