import { beforeEach, describe, expect, it } from "vitest";
import {
  clearStoredSyncCode,
  consumeSyncCodeFromHash,
  getStoredSyncCode,
  getSyncApiBaseUrl,
  hasStoredSyncCode,
  normalizeSyncCode,
  storeSyncCode
} from "./env";

describe("sync code environment helpers", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, "", "/app");
  });

  it("normalizes sync codes by trimming whitespace", () => {
    expect(normalizeSyncCode("  private-code  ")).toBe("private-code");
    expect(normalizeSyncCode("   ")).toBe("");
  });

  it("stores, reads, checks, and clears a sync code", () => {
    expect(hasStoredSyncCode()).toBe(false);
    storeSyncCode("  private-code  ");
    expect(hasStoredSyncCode()).toBe(true);
    expect(getStoredSyncCode()).toBe("private-code");
    clearStoredSyncCode();
    expect(getStoredSyncCode()).toBeNull();
  });

  it("consumes a sync code from the URL fragment without sending it to the server", () => {
    window.history.replaceState(null, "", "/app#sync=my%20private%20key");

    expect(consumeSyncCodeFromHash()).toBe("my private key");
    expect(getStoredSyncCode()).toBe("my private key");
    expect(window.location.hash).toBe("");
  });

  it("resolves API base URL from env or current origin", () => {
    expect(getSyncApiBaseUrl("https://api.example.test/")).toBe("https://api.example.test");
    expect(getSyncApiBaseUrl("")).toBe(window.location.origin);
  });
});
