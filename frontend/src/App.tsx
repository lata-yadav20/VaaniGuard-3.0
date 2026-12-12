import { useEffect, useState } from 'react';
import { fetchHealth, type HealthResponse } from './api/client';

function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Backend not reachable');
      });
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="max-w-xl w-full rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            VaaniGuard 3.0
          </h1>
          <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
            NeuroCall: Simulated Mode
          </span>
        </div>
        <p className="mt-3 text-sm text-slate-300">
          Initial project structure configured with React, TypeScript, Vite,
          Tailwind CSS, FastAPI, and SQLite. Feature modules are ready to be
          implemented.
        </p>

        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-sm">
          <p className="font-medium text-slate-200">Backend Health Check</p>
          {health ? (
            <div className="mt-2 space-y-1 text-emerald-300">
              <p>API Status: {health.status}</p>
              <p>SQLite Database: {health.database}</p>
              <p>NeuroCall Mode: {health.neurocall_mode}</p>
            </div>
          ) : error ? (
            <p className="mt-2 text-slate-400">
              Backend offline ({error}). Start FastAPI on port 8000 to verify
              live health status.
            </p>
          ) : (
            <p className="mt-2 text-slate-400">Checking backend...</p>
          )}
        </div>
      </div>
    </main>
  );
}

export default App;
