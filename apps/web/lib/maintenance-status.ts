// Called only by server routes and the Next.js proxy. Never forward browser credentials.
export async function readMaintenanceStatus(): Promise<boolean | null> {
  const origin = (process.env.ENDOORA_API_INTERNAL_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
  try {
    const response = await fetch(origin + "/api/public/maintenance/", {
      headers: { "X-Forwarded-Proto": process.env.NODE_ENV === "production" ? "https" : "http" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return typeof data?.isEnabled === "boolean" ? data.isEnabled : null;
  } catch {
    return null;
  }
}
