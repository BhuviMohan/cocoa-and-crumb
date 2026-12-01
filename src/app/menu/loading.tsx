export default function MenuLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 animate-pulse">
      <div className="h-4 w-40 bg-[#F5EBDD] rounded-full mb-3" />
      <div className="h-10 w-64 bg-[#F5EBDD] rounded-2xl mb-8" />
      <div className="h-28 bg-white rounded-3xl border border-[#3E2723]/10 mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-3xl overflow-hidden border border-[#3E2723]/10 h-96"
          >
            <div className="h-52 bg-[#F5EBDD]" />
            <div className="p-5 space-y-3">
              <div className="h-5 w-3/4 bg-[#F5EBDD] rounded-lg" />
              <div className="h-4 w-full bg-[#F5EBDD]/70 rounded-lg" />
              <div className="h-8 w-1/2 bg-[#F5EBDD] rounded-full mt-4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
