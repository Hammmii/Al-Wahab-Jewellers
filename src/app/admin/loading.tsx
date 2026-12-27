export default function Loading() {
  return (
    <div className="p-6 motion-safe:animate-pulse" aria-busy="true">
      <div className="mb-6 h-8 w-48 rounded-lg bg-secondary" />
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map(i => <div key={i} className="h-28 rounded-xl bg-card" />)}
      </div>
    </div>
  )
}
