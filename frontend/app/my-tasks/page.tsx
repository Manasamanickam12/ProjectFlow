
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/services/api";

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  project_id: number;
  assigned_to: number;
  due_date: string | null;
}

export default function MyTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    apiRequest<Task[]>("/tasks", {}, token)
      .then(setTasks)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="text-blue-400 hover:underline">
          ← Back to Dashboard
        </Link>

        <h1 className="mt-8 text-3xl font-bold">My Tasks</h1>
        <p className="mt-2 text-slate-400">
          View your assigned tasks.
        </p>

        {loading && (
          <p className="mt-8 text-slate-400">Loading tasks...</p>
        )}

        {error && (
          <p className="mt-8 rounded-lg bg-red-900/40 p-4 text-red-300">
            {error}
          </p>
        )}

        {!loading && !error && tasks.length === 0 && (
          <p className="mt-8 rounded-lg bg-slate-900 p-6 text-slate-400">
            No tasks found.
          </p>
        )}

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <h2 className="text-xl font-semibold">{task.title}</h2>

              <p className="mt-3 text-slate-400">
                {task.description || "No description available"}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <span className="rounded-full bg-blue-900 px-3 py-1 text-sm text-blue-300">
                  {task.status}
                </span>

                <span className="rounded-full bg-purple-900 px-3 py-1 text-sm text-purple-300">
                  {task.priority}
                </span>
              </div>

              <p className="mt-4 text-sm text-slate-500">
                Project ID: {task.project_id}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Due date: {task.due_date || "Not set"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
