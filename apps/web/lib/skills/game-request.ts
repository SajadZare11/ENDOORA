import { endooraWithCsrf, EndooraApiError, fetchCsrfToken } from "../endoora-api";
import { retryGameRequest } from "./game-backoff";
import { getActiveUserId } from "../client-storage";

// Share a single in-flight token request for this account in this page only.
// Never persist a token. Session rotation invalidates it on the server.
let cached: { owner: string; token: Promise<string> } | undefined;

export async function postGame<T>(endpoint: "save" | "practice", owner: string, payload: object, timeout = endpoint === "save" ? 30000 : 15000): Promise<T> {
  return retryGameRequest(owner + ":" + endpoint, () => sendGame<T>(endpoint, owner, payload, timeout));
}

async function sendGame<T>(endpoint: "save" | "practice", owner: string, payload: object, timeout: number) {
  if (owner !== getActiveUserId()) throw Error("account_changed");
  const signal = AbortSignal.timeout(timeout);
  for (let attempt = 0; ; attempt++) {
    if (!cached || cached.owner !== owner) cached = { owner, token: fetchCsrfToken() };
    const entry = cached;
    const token = await entry.token.catch(error => {
      if (cached === entry) cached = undefined;
      throw error;
    });
    if (owner !== getActiveUserId()) throw Error("account_changed");
    const response = await endooraWithCsrf("/backend/api/gamification/skills/" + endpoint + "/", {
      method: "POST", signal, headers: { "Content-Type": "application/json", "X-CSRFToken": token },
      body: JSON.stringify({ owner, ...payload }),
    });
    if (response.status === 403 && attempt === 0) {
      if (cached === entry) cached = undefined;
      continue;
    }
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new EndooraApiError(response.status, data, response.headers.get("Retry-After"));
    if (!data) throw Error("invalid_game_response");
    return data as T;
  }
}
