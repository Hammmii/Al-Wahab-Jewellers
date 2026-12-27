export default function Loading() {
  return (
    <div className="container py-12 motion-safe:animate-pulse" aria-busy="true">
      <div className="mx-auto mb-8 h-10 w-56 rounded-lg bg-secondary" />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map(i => <div key={i} className="aspect-[4/5] rounded-xl bg-card" />)}
      </div>
    </div>
  )
}
