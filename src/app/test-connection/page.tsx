'use client';

import { useState, useEffect } from 'react';
import { getDb } from '@/lib/firebase';
import { collection, addDoc, getDocs, Timestamp } from 'firebase/firestore';

interface HealthCheck {
  status: string;
  timestamp: Timestamp;
  id?: string;
}

export default function TestConnection() {
  const [checks, setChecks] = useState<HealthCheck[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHealthChecks();
  }, []);

  const fetchHealthChecks = async () => {
    try {
  const querySnapshot = await getDocs(collection(getDb(), 'health_check'));
      const checksData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as HealthCheck[];
      setChecks(checksData);
      setLoading(false);
    } catch (err) {
      setError('Error fetching health checks: ' + (err as Error).message);
      setLoading(false);
    }
  };

  const addHealthCheck = async () => {
    try {
  const docRef = await addDoc(collection(getDb(), 'health_check'), {
        status: 'healthy',
        timestamp: Timestamp.now()
      });
      console.log('Document written with ID: ', docRef.id);
      fetchHealthChecks(); // Refresh the list
    } catch (err) {
      setError('Error adding health check: ' + (err as Error).message);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-red-500">{error}</div>
    </div>
  );

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Firebase Connection Test</h1>
        
        <button
          onClick={addHealthCheck}
          className="mb-8 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded transition"
        >
          Add Health Check
        </button>

        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Health Checks</h2>
            {checks.length === 0 ? (
              <p className="text-gray-500">No health checks recorded yet.</p>
            ) : (
              <ul className="space-y-4">
                {checks.map((check) => (
                  <li 
                    key={check.id}
                    className="border-b last:border-b-0 pb-4 last:pb-0"
                  >
                    <p className="text-sm text-gray-600">ID: {check.id}</p>
                    <p className="text-green-500 font-medium">Status: {check.status}</p>
                    <p className="text-gray-500 text-sm">
                      Time: {check.timestamp.toDate().toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}