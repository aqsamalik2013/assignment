
"use client";

import { getFirebaseAuth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function Header() {
  const router = useRouter();

  const handleSignOut = async () => {
    const auth = getFirebaseAuth();
    await signOut(auth);
    router.push("/");
  };

  return (
    <header className="bg-white shadow-md">
      <div className="max-w-5xl mx-auto px-4 py-2 flex justify-between items-center">
        <h1 className="text-xl font-bold">FCP</h1>
        <button
          onClick={handleSignOut}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
        >
          Sign Out
        </button>
      </div>
    </header>
  );
}
