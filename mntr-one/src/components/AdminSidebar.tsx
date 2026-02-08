import { NavLink } from "react-router-dom";

export default function AdminSidebar() {
  return (
    <aside className="w-56  text-black p-2 border-r border-gray-200">
      <nav className="space-y-2">
        <NavLink
          to="/admin/dashboard"
          className={({ isActive }) =>
            `block  rounded px-2 py-2 ${
              isActive ? "bg-black text-white" : "hover:bg-zinc-800 hover:text-white"
            }`
          }
        >
          Dashboard
        </NavLink>

          <NavLink
          to="/admin/courses"
          className={({ isActive }) =>
            `block  rounded px-2 py-2 ${
              isActive ? "bg-black text-white" : "hover:bg-zinc-800 hover:text-white"
            }`
          }
        >
            Courses
        </NavLink>

        
          <NavLink
          to="/admin/accounts"
         className={({ isActive }) =>
            `block  rounded px-2 py-2 ${
              isActive ? "bg-black text-white" : "hover:bg-zinc-800 hover:text-white"
            }`
          }
        >
          Accounts
        </NavLink>
        
        
      </nav>
    </aside>
  );
}
