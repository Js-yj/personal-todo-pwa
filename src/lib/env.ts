const SYNC_CODE_STORAGE_KEY = "personal-todo-sync-code";

export function normalizeSyncCode(value: string | null | undefined): string {
  return (value ?? "").trim();
}

export function storeSyncCode(value: string): string {
  const normalized = normalizeSyncCode(value);
  if (!normalized) {
    clearStoredSyncCode();
    return "";
  }
  localStorage.setItem(SYNC_CODE_STORAGE_KEY, normalized);
  return normalized;
}

export function getStoredSyncCode(): string | null {
  const value = normalizeSyncCode(localStorage.getItem(SYNC_CODE_STORAGE_KEY));
  return value || null;
}

export function hasStoredSyncCode(): boolean {
  return Boolean(getStoredSyncCode());
}

export function clearStoredSyncCode(): void {
  localStorage.removeItem(SYNC_CODE_STORAGE_KEY);
}

export function consumeSyncCodeFromHash(): string | null {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const syncCode = normalizeSyncCode(params.get("sync"));
  if (!syncCode) return null;

  storeSyncCode(syncCode);
  window.history.replaceState(null, document.title, `${window.location.pathname}${window.location.search}`);
  return syncCode;
}

export function getSyncApiBaseUrl(value: string | undefined = import.meta.env.VITE_SYNC_API_URL): string {
  const configured = normalizeSyncCode(value);
  const base = configured || window.location.origin;
  return base.replace(/\/+$/, "");
}

export interface DirectSupabaseConfig {
  url: string;
  serviceRoleKey: string;
  syncKey: string;
  workspaceId: string;
}

export function getDirectSupabaseConfig(): DirectSupabaseConfig | null {
  const url = normalizeSyncCode(import.meta.env.VITE_SUPABASE_URL);
  const serviceRoleKey = normalizeSyncCode(import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY);
  const syncKey = normalizeSyncCode(import.meta.env.VITE_SYNC_KEY);
  const workspaceId = normalizeSyncCode(import.meta.env.VITE_SYNC_WORKSPACE_ID) || "personal";

  if (!url || !serviceRoleKey || !syncKey) return null;
  return { url, serviceRoleKey, syncKey, workspaceId };
}
