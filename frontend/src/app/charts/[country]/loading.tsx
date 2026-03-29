export default function Loading() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <div className="h-8 w-32 bg-gray-800 rounded animate-pulse mb-6" />
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 py-3 border-b border-gray-800">
          <div className="w-8 h-5 bg-gray-800 rounded animate-pulse" />
          <div className="w-12 h-12 bg-gray-800 rounded animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-800 rounded animate-pulse w-3/4" />
            <div className="h-3 bg-gray-800 rounded animate-pulse w-1/2" />
          </div>
        </div>
      ))}
    </main>
  );
}
