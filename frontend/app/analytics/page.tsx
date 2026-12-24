
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/services/api";

interface DashboardStats {
  total_projects: number;
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  in_progress_tasks: number;
  total_developers: number;
  completion_percentage: number;
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    apiRequest<DashboardStats>("/analytics/dashboard", {}, token)
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { title: "Total Projects", value: stats?.total_projects ?? 0, icon: "📁" },
    { title: "Total Tasks", value: stats?.total_tasks ?? 0, icon: "📋" },
    { title: "Completed Tasks", value: stats?.completed_tasks ?? 0, icon: "✅" },
    { title: "Pending Tasks", value: stats?.pending_tasks ?? 0, icon: "⏳" },
    { title: "In Progress", value: stats?.in_progress_tasks ?? 0, icon: "🔄" },
    { title: "Developers", value: stats?.total_developers ?? 0, icon: "👥" },
  ];

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="text-blue-400 hover:underline">
          ← Back to Dashboard
        </Link>

        <h1 className="mt-8 text-3xl font-bold">Analytics</h1>
        <p className="mt-2 text-slate-400">
          Overview of your project performance.
        </p>

        {loading && <p className="mt-8">Loading analytics...</p>}

        {error && (
          <p className="mt-8 rounded-lg bg-red-900/40 p-4 text-red-300">
            {error}
          </p>
        )}

        {stats && (
          <>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-6"
                >
                  <p className="text-3xl">{card.icon}</p>
                  <p className="mt-4 text-sm text-slate-400">{card.title}</p>
                  <h2 className="mt-2 text-3xl font-bold">{card.value}</h2>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-xl font-semibold">Task Completion</h2>

              <p className="mt-4 text-4xl font-bold text-green-400">
                {stats.completion_percentage}%
              </p>

              <div className="mt-5 h-4 overflow-hidden rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-green-500"
                  style={{
                    width: `${Math.min(stats.completion_percentage, 100)}%`,
                  }}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
