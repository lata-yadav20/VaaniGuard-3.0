import { useState, type ReactNode } from 'react';
import type { HealthResponse } from '../api/client';
import type { ModuleId, PlatformModule } from '../types';
import { MenuIcon } from './Icons';
import { Sidebar } from './Sidebar';
import { SimulatedDataBadge } from './StatusBadge';

interface LayoutProps {
  modules: PlatformModule[];
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  backendHealth: HealthResponse | null;
  backendOffline: boolean;
  children: ReactNode;
}

export function Layout({
  modules,
  activeModule,
  onSelectModule,
  backendHealth,
  backendOffline,
  children,
}: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentModule = modules.find((m) => m.id === activeModule) ?? modules[0];

  return (
    <div className="flex min-h-screen bg-vg-main text-vg-text">
      <Sidebar
        modules={modules}
        activeModule={activeModule}
        onSelectModule={onSelectModule}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top enterprise bar */}
        <header className="sticky top-0 z-30 border-b border-vg-border bg-vg-sidebar/95 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-vg-border bg-vg-card p-2 text-vg-muted hover:border-vg-border-hover hover:text-vg-text lg:hidden"
                aria-label="Open navigation menu"
              >
                <MenuIcon className="h-5 w-5" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-vg-cyan">VaaniGuard 3.0</span>
                  <span className="text-xs text-vg-border-hover">/</span>
                  <span className="text-xs font-semibold text-vg-text">{currentModule.name}</span>
                </div>
                <p className="hidden text-[11px] text-vg-muted sm:block">
                  {currentModule.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SimulatedDataBadge label="Simulated Data Mode" />
              {backendHealth ? (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/25 bg-vg-input px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  API + SQLite Ready ({backendHealth.neurocall_mode})
                </span>
              ) : (
                <span
                  className="inline-flex items-center gap-1.5 rounded-md border border-vg-border bg-vg-input px-2.5 py-1 text-[11px] text-vg-muted"
                  title={
                    backendOffline
                      ? 'FastAPI backend not started; UI displaying fictional demo data.'
                      : 'Checking FastAPI health endpoint'
                  }
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-vg-blue" />
                  {backendOffline ? 'Demo Snapshot (API Offline)' : 'Checking API...'}
                </span>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
