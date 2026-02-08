const COURSES = [
  { title: "React for Beginners", price: "FREE" },
  { title: "Advanced Node.js", price: "₹2999" },
  { title: "System Design", price: "₹1999" },
  { title: "Data Structures", price: "FREE" },
];

export default function CourseSection() {
  return (
    <section id="courses" className="bg-white">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="text-2xl font-bold tracking-tight">
          Popular Courses
        </h2>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {COURSES.map((course, idx) => (
            <div
              key={idx}
              className="rounded-xl border bg-white p-4 transition hover:shadow-md"
            >
              <div className="h-32 rounded-lg bg-gray-100" />

              <h3 className="mt-4 text-sm font-bold">
                {course.title}
              </h3>

              <p className="mt-1 text-xs font-semibold text-gray-500">
                {course.price}
              </p>

              <button className="mt-4 w-full rounded-md bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                View Course
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
