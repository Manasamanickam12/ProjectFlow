
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/services/api";

interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
  is_active: boolean;
}

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    apiRequest<User>("/auth/me", {}, token)
      .then(setUser)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("access_token");
    router.replace("/login");
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-blue-400 hover:underline">
          ← Back to Dashboard
        </Link>

        <h1 className="mt-8 text-3xl font-bold">Settings</h1>
        <p className="mt-2 text-slate-400">
          Manage your account information.
        </p>

        {loading && <p className="mt-8">Loading profile...</p>}

        {error && (
          <p className="mt-8 rounded-lg bg-red-900/40 p-4 text-red-300">
            {error}
          </p>
        )}

        {user && (
          <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold">My Profile</h2>

            <div className="mt-6 space-y-5">
              <div>
                <p className="text-sm text-slate-400">Full Name</p>
                <p className="mt-1 text-lg">{user.full_name}</p>
              </div>

              <div>
                <p className="text-sm text-slate-400">Email</p>
                <p className="mt-1 text-lg">{user.email}</p>
              </div>

              <div>
                <p className="text-sm text-slate-400">Role</p>
                <p className="mt-1 text-lg capitalize">{user.role}</p>
              </div>

              <div>
                <p className="text-sm text-slate-400">Account Status</p>
                <p className="mt-1 text-lg">
                  {user.is_active ? "Active" : "Inactive"}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="mt-8 rounded-lg bg-red-600 px-6 py-3 font-semibold hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
