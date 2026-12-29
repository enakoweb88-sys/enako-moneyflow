import { Database } from 'lucide-react'

export function UnavailablePanel({ title, sections }: { title: string; sections: string[] }) {
  return (
    <section className="mx-auto max-w-7xl space-y-6 py-4 text-[#102a43]">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="text-sm text-slate-600" role="status">
        This service is not connected. No figures or records are available.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {sections.map((section) => (
          <article className="mf-card p-6" key={section}>
            <Database aria-hidden className="mb-5 text-[#a9484e]" size={20} />
            <h2 className="font-semibold">{section}</h2>
            <p className="mt-2 text-sm text-slate-500">Not connected</p>
          </article>
        ))}
      </div>
    </section>
  )
}
