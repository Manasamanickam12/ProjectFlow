
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/services/api";

interface Project {
  id: number;
  name: string;
  description: string | null;
  status: string;
  priority: string;
  manager_id: number;
  start_date: string | null;
  due_date: string | null;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    apiRequest<Project[]>("/projects", {}, token)
      .then(setProjects)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="text-blue-400 hover:underline">
          ← Back to Dashboard
        </Link>

        <div className="mt-8">
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="mt-2 text-slate-400">
            View and manage your projects.
          </p>
        </div>

        {loading && (
          <p className="mt-8 text-slate-400">Loading projects...</p>
        )}

        {error && (
          <p className="mt-8 rounded-lg bg-red-900/40 p-4 text-red-300">
            {error}
          </p>
        )}

        {!loading && !error && projects.length === 0 && (
          <p className="mt-8 rounded-lg bg-slate-900 p-6 text-slate-400">
            No projects found.
          </p>
        )}

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {projects.map((project) => (
            <div
              key={project.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <h2 className="text-xl font-semibold">{project.name}</h2>

              <p className="mt-3 text-slate-400">
                {project.description || "No description available"}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <span className="rounded-full bg-blue-900 px-3 py-1 text-sm text-blue-300">
                  {project.status}
                </span>

                <span className="rounded-full bg-purple-900 px-3 py-1 text-sm text-purple-300">
                  {project.priority}
                </span>
              </div>

              <p className="mt-5 text-sm text-slate-500">
                Project ID: {project.id}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
