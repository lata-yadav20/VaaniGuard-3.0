import { ModuleIcon, SimulatedDataBadge } from '../components';
import type { ModuleId, PlatformModule } from '../types';

export function ModulePlaceholder({
  module,
  onReturnHome,
}: {
  module: PlatformModule;
  onReturnHome: (id: ModuleId) => void;
}) {
  return (
    <div className="mx-auto max-w-2xl py-8">
      <div className="rounded-2xl border border-vg-border bg-vg-panel p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-vg-border bg-vg-card text-vg-cyan">
              <ModuleIcon id={module.id} className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-vg-text">{module.name}</h1>
              <p className="text-xs text-vg-muted">{module.stageLabel}</p>
            </div>
          </div>
          <SimulatedDataBadge label="Upcoming Module" />
        </div>

        <p className="mt-4 text-sm leading-relaxed text-vg-muted">{module.description}</p>

        <div className="mt-5 rounded-xl border border-vg-border bg-vg-card p-4 text-xs text-vg-muted">
          <p className="font-medium text-vg-text">Module Build Status</p>
          <p className="mt-1 leading-relaxed">
            Navigation is active and wired to this route. Full interactive workflows and FastAPI +
            SQLite persistence for <span className="text-vg-cyan">{module.name}</span> will be
            implemented in an upcoming stage.
            {module.id === 'neurocall'
              ? ' Note: NeuroCall signals remain strictly simulated unless authorized.'
              : ''}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onReturnHome('command-centre')}
            className="rounded-lg border border-vg-cyan/40 bg-vg-card px-4 py-2 text-xs font-semibold text-vg-cyan transition-colors hover:border-vg-cyan/70"
          >
            Back to Command Centre
          </button>
        </div>
      </div>
    </div>
  );
}
