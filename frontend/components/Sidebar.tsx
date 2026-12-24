
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const menuItems = [
  { name: "Dashboard", href: "/", icon: "🏠" },
  { name: "Projects", href: "/projects", icon: "📁" },
  { name: "My Tasks", href: "/my-tasks", icon: "📋" },
  { name: "Team Members", href: "/team-members", icon: "👥" },
  { name: "Activity Logs", href: "/activity-logs", icon: "📜" },
  { name: "Analytics", href: "/analytics", icon: "📊" },
  { name: "Settings", href: "/settings", icon: "⚙️" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    localStorage.removeItem("access_token");
    router.replace("/login");
  }

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-800 bg-slate-900 p-6 text-white md:block">
      <h1 className="text-2xl font-bold text-blue-400">
        ProjectFlow
      </h1>

      <nav className="mt-12 space-y-3">
        {menuItems.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-lg p-3 transition ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span className="mr-3">{item.icon}</span>
              {item.name}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={handleLogout}
        className="absolute bottom-8 left-6 right-6 rounded-lg bg-red-600 p-3 font-semibold hover:bg-red-700"
      >
        Logout
      </button>
    </aside>
  );
}
