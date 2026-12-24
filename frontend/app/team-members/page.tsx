
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/services/api";

interface TeamMember {
  id: number;
  full_name: string;
  email: string;
  role: string;
  is_active: boolean;
}

export default function TeamMembersPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    apiRequest<TeamMember[]>("/admin/users", {}, token)
      .then(setMembers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="text-blue-400 hover:underline">
          ← Back to Dashboard
        </Link>

        <h1 className="mt-8 text-3xl font-bold">Team Members</h1>
        <p className="mt-2 text-slate-400">
          View your project team members.
        </p>

        {loading && <p className="mt-8">Loading team members...</p>}

        {error && (
          <p className="mt-8 rounded-lg bg-red-900/40 p-4 text-red-300">
            {error}
          </p>
        )}

        {!loading && !error && members.length === 0 && (
          <p className="mt-8 rounded-lg bg-slate-900 p-6 text-slate-400">
            No team members found.
          </p>
        )}

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {members.map((member) => (
            <div
              key={member.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <h2 className="text-xl font-semibold">{member.full_name}</h2>
              <p className="mt-2 text-slate-400">{member.email}</p>

              <div className="mt-4 flex items-center justify-between">
                <span className="rounded-full bg-blue-900 px-3 py-1 text-sm text-blue-300">
                  {member.role}
                </span>

                <span className={member.is_active ? "text-green-400" : "text-red-400"}>
                  {member.is_active ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
