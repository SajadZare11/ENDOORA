// Per-page, per-account backoff. A busy leaderboard cannot delay recording a round.
const blockedUntil = new Map<string, number>();

export function retryDelay(key: string, fallback = 30000) {
  const remaining = (blockedUntil.get(key) ?? 0) - Date.now();
  return remaining > 0 ? remaining + 100 : fallback;
}

export async function retryGameRequest<T>(
  key: string, send: () => Promise<T>, maxWait = 3000,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const delay = retryDelay(key, 0);
    if (delay > maxWait) throw Error("rate_limited");
    if (delay) await new Promise(resolve => setTimeout(resolve, delay));
    try {
      return await send();
    } catch (error) {
      const response = error as { status?: number; retryAfterSeconds?: number | null };
      if (response?.status !== 429) throw error;
      const wait = Math.max(1, response.retryAfterSeconds ?? 1) * 1000 + Math.random() * 450;
      blockedUntil.set(key, Math.max(blockedUntil.get(key) ?? 0, Date.now() + wait));
      if (attempt >= 1 || wait + 100 > maxWait) throw error;
    }
  }
}
