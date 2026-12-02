/// <reference lib="esnext" />
/// <reference lib="webworker" />

/**
 * Serwist worker for the static export.
 *
 * It precaches the exported application resources and intentionally has no
 * general runtime-caching rules. Update activation requires a message from the
 * launching page and proceeds only when that page is the sole window client;
 * the worker never claims other open tabs.
 */
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

/**
 * Narrows a service-worker message source to a window client.
 *
 * @param source - Source attached to an extendable message event.
 * @returns Whether the source exposes a client identifier.
 */
function isClient(
  source: ExtendableMessageEvent["source"],
): source is Client {
  return source !== null && "id" in source;
}

/**
 * Allows a waiting update to skip waiting only when its requester is alone.
 *
 * The sole-client check avoids taking control of another open tab that may
 * still be using the previous cached application version.
 *
 * @param event - Message event carrying the launch-time activation request.
 */
function handleActivationRequest(event: ExtendableMessageEvent) {
  if (event.data?.type !== "ACTIVATE_IF_SOLE_CLIENT" || !isClient(event.source)) {
    return;
  }

  // Never activate an update while another window may still use the old version.
  const requestingClient = event.source;
  event.waitUntil(
    (async () => {
      const clients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      if (clients.length !== 1 || clients[0].id !== requestingClient.id) {
        requestingClient.postMessage({ type: "ACTIVATION_DEFERRED" });
        return;
      }

      requestingClient.postMessage({ type: "ACTIVATION_APPROVED" });
      await self.skipWaiting();
    })(),
  );
}

self.addEventListener("message", handleActivationRequest);

// Keep updates waiting for the launch-time, sole-client activation handshake.
const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: false,
  clientsClaim: false,
  runtimeCaching: [],
  precacheOptions: {
    cleanupOutdatedCaches: true,
    navigateFallback: "/",
    navigateFallbackAllowlist: [/^\/$/],
  },
});

serwist.addEventListeners();
