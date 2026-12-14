import type { ModuleId, PlatformModule } from '../types';
import { CloseIcon, ModuleIcon, ShieldIcon } from './Icons';

interface SidebarProps {
  modules: PlatformModule[];
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  modules,
  activeModule,
  onSelectModule,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-vg-sidebar text-vg-text">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-vg-border px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-vg-border bg-vg-card text-vg-cyan">
            <ShieldIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-vg-text">VaaniGuard 3.0</p>
            <p className="text-[11px] text-vg-cyan/80">Banking Voice-Fraud Suite</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-vg-muted hover:bg-vg-card hover:text-vg-text lg:hidden"
          aria-label="Close navigation menu"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Platform modules">
        <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-vg-muted/80 uppercase">
          Modules
        </p>
        {modules.map((mod) => {
          const isActive = mod.id === activeModule;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => {
                onSelectModule(mod.id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs transition-colors ${
                isActive
                  ? 'border-vg-cyan/40 bg-vg-card text-vg-text'
                  : 'border-transparent text-vg-muted hover:border-vg-border hover:bg-vg-panel hover:text-vg-text'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <ModuleIcon
                  id={mod.id}
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-vg-cyan' : 'text-vg-muted group-hover:text-vg-cyan'
                  }`}
                />
                <span className="font-medium">{mod.name}</span>
              </span>
              {mod.implemented ? (
                <span className="rounded border border-vg-cyan/25 bg-vg-input px-1.5 py-0.5 text-[10px] font-semibold text-vg-cyan">
                  Live UI
                </span>
              ) : (
                <span className="rounded border border-vg-border bg-vg-input px-1.5 py-0.5 text-[10px] text-vg-muted">
                  Soon
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Clear simulation disclosure */}
      <div className="border-t border-vg-border p-4">
        <div className="rounded-lg border border-amber-400/25 bg-vg-input p-3">
          <p className="text-[11px] font-semibold tracking-wide text-amber-300 uppercase">
            NeuroCall: Simulated
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-vg-muted">
            All voice signals, call volumes, and fraud alerts use fictional demo data. No live
            telephony API is connected.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-vg-border lg:block">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-vg-border bg-vg-sidebar">
            {navContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
