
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

export default function Home() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      setError("Please log in to view your dashboard.");
      return;
    }

    apiRequest<DashboardStats>("/analytics/dashboard", {}, token)
      .then(setStats)
      .catch((err) => setError(err.message || "Unable to load dashboard."));
  }, []);

  const cards = [
    {
      title: "Total Projects",
      value: stats?.total_projects ?? 0,
      icon: "📁",
      color: "from-blue-500/20 to-blue-600/5",
      iconColor: "text-blue-400",
    },
    {
      title: "Total Tasks",
      value: stats?.total_tasks ?? 0,
      icon: "📋",
      color: "from-violet-500/20 to-violet-600/5",
      iconColor: "text-violet-400",
    },
    {
      title: "Completed Tasks",
      value: stats?.completed_tasks ?? 0,
      icon: "✓",
      color: "from-emerald-500/20 to-emerald-600/5",
      iconColor: "text-emerald-400",
    },
    {
      title: "Team Members",
      value: stats?.total_developers ?? 0,
      icon: "👥",
      color: "from-orange-500/20 to-orange-600/5",
      iconColor: "text-orange-400",
    },
  ];

  const completion = Math.min(
    100,
    Math.max(0, stats?.completion_percentage ?? 0)
  );

  return (
    <div className="min-h-screen bg-[#080d1a] px-5 py-8 text-white sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-400">
              WORKSPACE OVERVIEW
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Track your projects, tasks and team performance.
            </p>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold shadow-lg shadow-blue-900/30 transition hover:bg-blue-500"
          >
            + View Projects
          </Link>
        </header>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Loading */}
        {!stats && !error && (
          <div className="rounded-2xl border border-slate-800 bg-[#111a2e] p-8 text-center text-slate-400">
            Loading dashboard...
          </div>
        )}

        {/* Statistics */}
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-800 bg-[#111a2e] p-6 transition duration-300 hover:-translate-y-1 hover:border-slate-600"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-400">
                  {card.title}
                </p>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${card.color} text-xl ${card.iconColor}`}
                >
                  {card.icon}
                </div>
              </div>

              <h2 className="mt-5 text-4xl font-bold tracking-tight">
                {stats ? card.value : "--"}
              </h2>

              <p className="mt-2 text-xs text-slate-500">
                Workspace statistics
              </p>
            </div>
          ))}
        </section>

        {/* Main Content */}
        <section className="mt-8 grid gap-6 lg:grid-cols-3">

          {/* Task Completion */}
          <div className="rounded-2xl border border-slate-800 bg-[#111a2e] p-7 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">
                  Task Completion
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Overall progress across your workspace
                </p>
              </div>

              <span className="rounded-lg bg-blue-500/10 px-3 py-2 text-sm font-semibold text-blue-400">
                {stats ? `${completion}%` : "--"}
              </span>
            </div>

            <div className="mt-8 h-3 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-700"
                style={{ width: `${completion}%` }}
              />
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-800/50 p-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                  <p className="text-xs text-slate-400">Pending</p>
                </div>
                <p className="mt-3 text-2xl font-bold">
                  {stats?.pending_tasks ?? "--"}
                </p>
              </div>

              <div className="rounded-xl bg-slate-800/50 p-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-400" />
                  <p className="text-xs text-slate-400">In Progress</p>
                </div>
                <p className="mt-3 text-2xl font-bold">
                  {stats?.in_progress_tasks ?? "--"}
                </p>
              </div>

              <div className="rounded-xl bg-slate-800/50 p-4 col-span-2 sm:col-span-1">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <p className="text-xs text-slate-400">Completed</p>
                </div>
                <p className="mt-3 text-2xl font-bold">
                  {stats?.completed_tasks ?? "--"}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-2xl border border-slate-800 bg-[#111a2e] p-7">
            <h2 className="text-lg font-semibold">Quick Access</h2>
            <p className="mt-1 text-sm text-slate-400">
              Navigate your workspace
            </p>

            <div className="mt-6 space-y-3">
              <Link
                href="/projects"
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-800/40 p-4 transition hover:border-blue-500/50 hover:bg-blue-500/10"
              >
                <span className="text-sm font-medium">📁 Projects</span>
                <span className="text-slate-500">→</span>
              </Link>

              <Link
                href="/my-tasks"
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-800/40 p-4 transition hover:border-blue-500/50 hover:bg-blue-500/10"
              >
                <span className="text-sm font-medium">📋 My Tasks</span>
                <span className="text-slate-500">→</span>
              </Link>

              <Link
                href="/team-members"
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-800/40 p-4 transition hover:border-blue-500/50 hover:bg-blue-500/10"
              >
                <span className="text-sm font-medium">👥 Team Members</span>
                <span className="text-slate-500">→</span>
              </Link>

              <Link
                href="/analytics"
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-800/40 p-4 transition hover:border-blue-500/50 hover:bg-blue-500/10"
              >
                <span className="text-sm font-medium">📊 Analytics</span>
                <span className="text-slate-500">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          ProjectFlow · Project Management Platform
        </footer>

      </div>
    </div>
  );
}
