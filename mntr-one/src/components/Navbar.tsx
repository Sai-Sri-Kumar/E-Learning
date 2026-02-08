import { Search } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="w-full border-b bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <h1 className="text-3xl font-extrabold tracking-tight">mntr.</h1>

        {/* Links */}
        <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-gray-600">
          <a href="#about" className="hover:text-black">About</a>
          <a href="#courses" className="hover:text-black">Courses</a>
          <a href="#pricing" className="hover:text-black">Pricing</a>
        </div>

        {/* Right Section: Search + Login */}
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="flex items-center gap-2 rounded-md border px-3 py-1.5">
            <Search size={16} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search courses..."
              className="w-32 text-sm outline-none md:w-48"
            />
          </div>

          {/* Login */}
          <button className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700">
            Login
          </button>
        </div>
      </div>
    </nav>
  );
}
