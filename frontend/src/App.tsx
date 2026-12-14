import { useEffect, useState } from 'react';
import { fetchHealth, type HealthResponse } from './api/client';
import { Layout } from './components';
import { PLATFORM_MODULES } from './data/mockCommandCentre';
import {
  AgentShieldSimulator,
  CommandCentre,
  EvidenceTrail,
  FraudLossCalculator,
  IntentLockEngine,
  ModulePlaceholder,
  NeuroCallSandbox,
  TrustBridgePortal,
} from './pages';
import type { ModuleId } from './types';

function readModuleFromHash(): ModuleId {
  const raw = window.location.hash.replace(/^#\/?/, '') as ModuleId;
  const exists = PLATFORM_MODULES.some((mod) => mod.id === raw);
  return exists ? raw : 'command-centre';
}

function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>(() => readModuleFromHash());
  const [backendHealth, setBackendHealth] = useState<HealthResponse | null>(null);
  const [backendOffline, setBackendOffline] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setActiveModule(readModuleFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    fetchHealth()
      .then((res) => {
        setBackendHealth(res);
        setBackendOffline(false);
      })
      .catch(() => {
        setBackendOffline(true);
      });
  }, []);

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    window.location.hash = `#/${id}`;
  };

  const selectedModule =
    PLATFORM_MODULES.find((mod) => mod.id === activeModule) ?? PLATFORM_MODULES[0];

  return (
    <Layout
      modules={PLATFORM_MODULES}
      activeModule={activeModule}
      onSelectModule={handleSelectModule}
      backendHealth={backendHealth}
      backendOffline={backendOffline}
    >
      {activeModule === 'command-centre' ? (
        <CommandCentre onNavigate={handleSelectModule} />
      ) : activeModule === 'fraudloss' ? (
        <FraudLossCalculator />
      ) : activeModule === 'agentshield' ? (
        <AgentShieldSimulator />
      ) : activeModule === 'neurocall' ? (
        <NeuroCallSandbox />
      ) : activeModule === 'intentlock' ? (
        <IntentLockEngine />
      ) : activeModule === 'trustbridge' ? (
        <TrustBridgePortal />
      ) : activeModule === 'evidencetrail' ? (
        <EvidenceTrail />
      ) : (
        <ModulePlaceholder module={selectedModule} onReturnHome={handleSelectModule} />
      )}
    </Layout>
  );
}

export default App;
