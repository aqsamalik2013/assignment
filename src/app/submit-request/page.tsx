"use client"; // 👈 required at the very top for hooks to work

import React, { useState, useEffect } from "react"; // 👈 make sure this line is here
import { getDb } from "@/lib/firebase";
import { addDoc, collection, Timestamp } from "firebase/firestore";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/app/components/Header";

export default function SubmitRequestPage() {
  const { user, loading: authLoading, error: authError } = useAuth("student");
  const [form, setForm] = useState({
    name: "",
    email: "",
    category: "",
    details: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ This is where useEffect is used — now properly imported and working
  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: user.displayName || "",
        email: user.email || "",
      }));
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const db = getDb();
      await addDoc(collection(db, "requests"), {
        ...form,
        timestamp: Timestamp.now(),
        status: "pending",
      });
      alert("Request submitted successfully!");
      setForm({ name: "", email: "", category: "", details: "" });
    } catch (err: any) {
      setError("Error submitting request: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading)
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (authError)
    return <div className="min-h-screen flex items-center justify-center text-red-600">{authError}</div>;

  if (!user)
    return <div className="min-h-screen flex items-center justify-center">Redirecting to login...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="p-8 max-w-2xl mx-auto bg-white shadow-lg rounded-lg">
        <h1 className="text-3xl font-bold mb-6">Submit a Request</h1>

        {error && <p className="text-red-600 mb-4">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={form.name}
            onChange={handleChange}
            className="w-full p-3 border rounded"
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Your Email"
            value={form.email}
            onChange={handleChange}
            className="w-full p-3 border rounded"
            required
          />
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full p-3 border rounded"
            required
          >
            <option value="">Select Category</option>
            <option value="Technical">Technical</option>
            <option value="Administrative">Administrative</option>
            <option value="Financial">Financial</option>
          </select>
          <textarea
            name="details"
            placeholder="Describe your issue"
            value={form.details}
            onChange={handleChange}
            className="w-full p-3 border rounded"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            {loading ? "Submitting..." : "Submit Request"}
          </button>
        </form>
      </div>
    </div>
  );
}
