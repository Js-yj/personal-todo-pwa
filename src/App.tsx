import { useMemo, useState } from "react";
import { createApiTodoRepository, createDirectSupabaseTodoRepository, createLocalTodoRepository, createLockedTodoRepository } from "./data/todoRepository";
import {
  clearStoredSyncCode,
  consumeSyncCodeFromHash,
  getDirectSupabaseConfig,
  getStoredSyncCode,
  getSyncApiBaseUrl,
  normalizeSyncCode,
  storeSyncCode
} from "./lib/env";
import { SyncGate } from "./components/SyncGate";
import { AppShell } from "./components/AppShell";

export function App() {
  const [syncCode, setSyncCode] = useState<string | null>(() => consumeSyncCodeFromHash() ?? getStoredSyncCode());
  const [isDemo, setDemo] = useState(false);
  const localRepository = useMemo(() => createLocalTodoRepository(), []);
  const apiBaseUrl = getSyncApiBaseUrl();
  const directConfig = getDirectSupabaseConfig();

  const repository = useMemo(() => {
    if (!syncCode) return localRepository;
    if (directConfig) {
      if (syncCode !== directConfig.syncKey) return createLockedTodoRepository();
      return createDirectSupabaseTodoRepository(directConfig);
    }
    return createApiTodoRepository({ baseUrl: apiBaseUrl, syncCode });
  }, [apiBaseUrl, directConfig, localRepository, syncCode]);

  const useSyncCode = (value: string) => {
    const normalized = normalizeSyncCode(value);
    if (!normalized) return;
    storeSyncCode(normalized);
    setDemo(false);
    setSyncCode(normalized);
  };

  const resetSync = () => {
    clearStoredSyncCode();
    setSyncCode(null);
    setDemo(false);
  };

  if (!syncCode && !isDemo) {
    return <SyncGate onUseSyncCode={useSyncCode} onUseDemo={() => setDemo(true)} />;
  }

  return <AppShell repository={repository} syncCode={syncCode} isDemo={isDemo || !syncCode} onResetSync={resetSync} />;
}
