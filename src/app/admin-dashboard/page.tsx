"use client";

import React, { useState, useEffect } from "react";
import { getDb } from "@/lib/firebase";
import {
  collection,
  getDocs,
  Timestamp,
  QueryDocumentSnapshot,
  updateDoc,
  doc as firestoreDoc,
} from "firebase/firestore";
import Header from "@/app/components/Header";
import { useAuth } from "@/hooks/useAuth"; // ✅ Make sure this hook exists

interface Request {
  id: string;
  name: string;
  email: string;
  category: string;
  details: string;
  timestamp: Timestamp;
  status?: string;
  aiAnalysis?: {
    category: string;
    urgency: "low" | "medium" | "high";
    summary: string;
    suggestedReply: string;
  };
}

export default function AdminDashboard() {
  const { user, loading: authLoading, error: authError } = useAuth("admin");
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ✅ Fetch data when user is available
  useEffect(() => {
    if (user) {
      fetchRequests();
    }
  }, [user]);

  const fetchRequests = async () => {
    setLoading(true);
    setError("");
    try {
      const querySnapshot = await getDocs(collection(getDb(), "requests"));
      const reqs = querySnapshot.docs.map((d: QueryDocumentSnapshot) => {
        const data = d.data();
        return {
          id: d.id,
          name: data.name || "",
          email: data.email || "",
          category: data.category || "",
          details: data.details || "",
          timestamp: data.timestamp || Timestamp.now(),
          status: data.status || "pending",
          aiAnalysis: data.aiAnalysis || undefined,
        };
      });
      setRequests(reqs);
    } catch (err: any) {
      setError("Error loading requests: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const markResolved = async (id: string) => {
    setLoading(true);
    setError("");
    try {
      const db = getDb();
      await updateDoc(firestoreDoc(db, "requests", id), { status: "resolved" });
      await fetchRequests();
    } catch (err: any) {
      setError("Error updating status: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (authError) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-600">
        {authError}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Redirecting to login...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="p-8">
        <div className="max-w-5xl mx-auto bg-white shadow-lg rounded-lg p-8">
          <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
          {loading ? (
            <div className="text-blue-600">Loading requests...</div>
          ) : error ? (
            <div className="text-red-600">{error}</div>
          ) : requests.length === 0 ? (
            <div className="text-gray-500">No requests found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-2 border">Category</th>
                    <th className="px-4 py-2 border">Urgency</th>
                    <th className="px-4 py-2 border">AI Summary</th>
                    <th className="px-4 py-2 border">Name</th>
                    <th className="px-4 py-2 border">Email</th>
                    <th className="px-4 py-2 border">Details</th>
                    <th className="px-4 py-2 border">Timestamp</th>
                    <th className="px-4 py-2 border">Status</th>
                    <th className="px-4 py-2 border">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req.id} className="border-b">
                      <td className="px-4 py-2 border font-semibold text-blue-700">
                        {req.category}
                      </td>
                      <td className="px-4 py-2 border">
                        <span
                          className={`font-semibold ${
                            req.aiAnalysis?.urgency === "high"
                              ? "text-red-600"
                              : req.aiAnalysis?.urgency === "medium"
                              ? "text-yellow-600"
                              : "text-green-600"
                          }`}
                        >
                          {req.aiAnalysis?.urgency || "N/A"}
                        </span>
                      </td>
                      <td className="px-4 py-2 border text-sm">
                        <div className="mb-1">
                          {req.aiAnalysis?.summary || "No AI analysis"}
                        </div>
                        <div className="text-xs text-gray-500">
                          Suggested Reply:
                        </div>
                        <div className="text-sm">
                          {req.aiAnalysis?.suggestedReply || "N/A"}
                        </div>
                      </td>
                      <td className="px-4 py-2 border">{req.name}</td>
                      <td className="px-4 py-2 border">{req.email}</td>
                      <td className="px-4 py-2 border text-gray-700">
                        {req.details}
                      </td>
                      <td className="px-4 py-2 border text-sm text-gray-500">
                        {req.timestamp.toDate().toLocaleString()}
                      </td>
                      <td className="px-4 py-2 border">
                        <span
                          className={
                            req.status === "resolved"
                              ? "text-green-600 font-semibold"
                              : "text-yellow-600 font-semibold"
                          }
                        >
                          {req.status || "pending"}
                        </span>
                      </td>
                      <td className="px-4 py-2 border">
                        {req.status !== "resolved" && (
                          <button
                            className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 transition"
                            onClick={() => markResolved(req.id)}
                            disabled={loading}
                          >
                            Mark as Resolved
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
