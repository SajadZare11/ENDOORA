// Client-only initialization may read storage, subscribe to events, start a
// worker or launch a request. Skip discarded mounts (including Strict Mode's
// first setup), and dispose subscriptions when their inputs change.
export function deferSetup(setup: () => void | (() => void)): () => void {
  let cancelled = false;
  let dispose: void | (() => void);
  queueMicrotask(() => {
    if (!cancelled) dispose = setup();
  });
  return () => {
    cancelled = true;
    dispose?.();
  };
}
