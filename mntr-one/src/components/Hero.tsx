export default function Hero() {
  return (
    <section className="bg-gray-50">
      <div className="mx-auto max-w-7xl px-6 py-20 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
          Learn Skills That Matter
        </h1>

        <p className="mt-4 text-lg text-gray-600">
          Industry-ready courses taught by experts.
        </p>

        <div className="mt-8 flex justify-center gap-4">
          <button className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700">
            Browse Courses
          </button>
          <button className="rounded-lg border px-6 py-3 text-sm font-semibold hover:bg-gray-100">
            Learn More
          </button>
        </div>
      </div>
    </section>
  );
}
