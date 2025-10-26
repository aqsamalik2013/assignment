
"use client";

import { useState, useEffect } from 'react';
import { getFirebaseAuth, getDb } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

export function useAuth(role?: string) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const auth = getFirebaseAuth();
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const db = getDb();
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          if (role && userData.role !== role) {
            setError('You do not have permission to access this page.');
            router.push('/'); // Redirect to a generic page
          } else {
            setUser(user);
          }
        } else {
          setError('User data not found.');
          router.push('/');
        }
      } else {
        setUser(null);
        if (role) {
          router.push('/admin-login'); // or a general login page
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [role, router]);

  return { user, loading, error };
}
