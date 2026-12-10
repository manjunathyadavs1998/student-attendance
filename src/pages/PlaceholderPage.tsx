interface PlaceholderPageProps {
  title: string;
}

/** Stand-in for pages that aren't built yet. Each real page replaces its placeholder later. */
export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <main className="space-y-2 p-8">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="text-t3">This page is coming soon.</p>
    </main>
  );
}
