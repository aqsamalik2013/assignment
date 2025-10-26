"use client";

import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md text-center">
        <h1 className="text-3xl font-bold mb-6">AI Workflow Automator</h1>
        <p className="mb-8 text-gray-600">Select your portal to continue:</p>
        <div className="space-y-4">
          <button
            className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded hover:bg-blue-700 transition"
            onClick={() => router.push("/student-login")}
          >
            Student Login
          </button>
          <button
            className="w-full bg-green-600 text-white font-semibold py-3 px-4 rounded hover:bg-green-700 transition"
            onClick={() => router.push("/admin-login")}
          >
            Admin Login
          </button>
        </div>
      </div>
    </div>
  );
}
