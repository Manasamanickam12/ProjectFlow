
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/services/api";

interface Activity {
  id: number;
  action: string;
  description: string;
  user_id: number;
  project_id: number | null;
  task_id: number | null;
  created_at: string;
}

export default function ActivityLogsPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    apiRequest<Activity[]>("/activity-logs/", {}, token)
      .then(setActivities)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">

        <Link href="/" className="text-blue-400 hover:underline">
          ← Back to Dashboard
        </Link>

        <h1 className="mt-8 text-3xl font-bold">Activity Logs</h1>

        <p className="mt-2 text-slate-400">
          Track project and task activities.
        </p>

        {loading && (
          <p className="mt-8 text-slate-400">Loading activities...</p>
        )}

        {error && (
          <p className="mt-8 rounded-lg bg-red-900/40 p-4 text-red-300">
            {error}
          </p>
        )}

        {!loading && !error && activities.length === 0 && (
          <p className="mt-8 rounded-lg bg-slate-900 p-6 text-slate-400">
            No activity logs found.
          </p>
        )}

        <div className="mt-8 space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-blue-400">
                  {activity.action}
                </h2>

                <span className="text-sm text-slate-500">
                  {new Date(activity.created_at).toLocaleString()}
                </span>
              </div>

              <p className="mt-3 text-slate-300">
                {activity.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                <span>User ID: {activity.user_id}</span>
                {activity.project_id !== null && (
                  <span>Project ID: {activity.project_id}</span>
                )}
                {activity.task_id !== null && (
                  <span>Task ID: {activity.task_id}</span>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}
