export default function ProductDetailLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 animate-pulse">
      <div className="h-5 w-32 bg-[#F5EBDD] rounded-full mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 aspect-[4/3] bg-[#F5EBDD] rounded-3xl" />
        <div className="lg:col-span-6 space-y-4">
          <div className="h-8 w-3/4 bg-[#F5EBDD] rounded-xl" />
          <div className="h-6 w-1/3 bg-[#F5EBDD] rounded-xl" />
          <div className="h-24 w-full bg-[#F5EBDD]/70 rounded-2xl" />
          <div className="h-12 w-full bg-[#F5EBDD] rounded-full mt-6" />
        </div>
      </div>
    </div>
  );
}
