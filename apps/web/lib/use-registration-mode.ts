"use client";

import { useEffect, useState } from "react";
import { endooraApi } from "./endoora-api";

type Mode = "closed" | "invite" | "public" | "loading" | "error";

// Only the in-flight request is shared between the two responsive menus.
let pending: Promise<Mode> | undefined;
function fetchMode() {
  pending ??= endooraApi<{ mode: string }>("/auth/register/")
    .then(({ mode }): Mode => mode === "public" || mode === "invite" || mode === "closed" ? mode : "error")
    .catch((): Mode => "error")
    .finally(() => { pending = undefined; });
  return pending;
}

export function useRegistrationMode() {
  const [mode, setMode] = useState<Mode>("loading");
  useEffect(() => {
    let mounted = true;
    const refresh = () => { void fetchMode().then(value => { if (mounted) setMode(value); }); };
    refresh();
    window.addEventListener("pageshow", refresh);
    return () => { mounted = false; window.removeEventListener("pageshow", refresh); };
  }, []);
  return mode;
}
