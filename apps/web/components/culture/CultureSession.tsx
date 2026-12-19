"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { endooraFetch } from "@/lib/endoora-api";
import { getScopedStorageKey } from "@/lib/client-storage";
import { createCultureActions, CULTURE_PROGRESS_STORAGE_KEY, type CultureProgressStore } from "@/lib/culture/progress";

type Owner = string | null | undefined;
const OwnerContext = createContext<Owner>(undefined);

export function useCultureProgress() {
  const owner = useContext(OwnerContext);
  const [saved, setSaved] = useState<CultureProgressStore>();
  const actions = useMemo(() => createCultureActions(owner, setSaved), [owner]);
  const [initial] = useState(actions.loadCultureProgress);
  return { ...actions, store: saved ?? initial };
}

export function CultureSession({ children }: { children: ReactNode }) {
  const [owner, setOwner] = useState<Owner>();
  const [unsaved, setUnsaved] = useState(false);
  const [status, setStatus] = useState<"checking" | "ready" | "failed">("checking");
  useEffect(() => {
    let pending: AbortController | undefined;
    async function verify() {
      pending?.abort();
      const request = new AbortController();
      pending = request;
      setStatus("checking");
      const timeout = window.setTimeout(() => request.abort(), 12000);
      try {
        const response = await endooraFetch("/auth/me/", { signal: request.signal });
        let account: string | null = null;
        if (response.ok) {
          const data = await response.json();
          if (typeof data.id !== "string" || !data.id.trim()) throw Error();
          account = data.id;
        } else if (response.status !== 401 && response.status !== 403) {
          throw Error();
        }
        if (request !== pending) return;
        if (account) {
          sessionStorage.removeItem(getScopedStorageKey(CULTURE_PROGRESS_STORAGE_KEY, null));
        }
        setOwner(account);
        setStatus("ready");
      } catch {
        if (request === pending) {
          setOwner(undefined);
          setStatus("failed");
        }
      } finally {
        window.clearTimeout(timeout);
      }
    }
    const checkStorage = (event: StorageEvent) => {
      if (!event.key || event.key === "endoora_active_user_id") void verify();
    };
    const checkReturn = (event: PageTransitionEvent) => {
      if (event.persisted) void verify();
    };
    const warn = () => setUnsaved(true);
    void verify();
    window.addEventListener("endoora:culture-write-failed", warn);
    window.addEventListener("endoora:auth-user-changed", verify);
    window.addEventListener("storage", checkStorage);
    window.addEventListener("pageshow", checkReturn);
    window.addEventListener("focus", verify);
    return () => {
      pending?.abort();
      pending = undefined;
      window.removeEventListener("endoora:culture-write-failed", warn);
      window.removeEventListener("endoora:auth-user-changed", verify);
      window.removeEventListener("storage", checkStorage);
      window.removeEventListener("pageshow", checkReturn);
      window.removeEventListener("focus", verify);
    };
  }, []);

  return (
    <>
      {unsaved && (
        <p role="alert" dir="rtl">ذخیره در مرورگر انجام نشد. پیش از خروج، از نوشته‌هایتان کپی بگیرید.</p>
      )}
      {status === "failed" && (
        <p role="alert" dir="rtl">
          بررسی حساب ممکن نشد. برای دسترسی به یادداشت‌ها و ثبت پیشرفت، صفحه را دوباره بارگذاری کنید.
        </p>
      )}
      {status === "ready" && owner === null && (
        <p dir="rtl" style={{ textAlign: "center", padding: "0.5rem" }}>
          در حالت مهمان، یادداشت‌ها و پیشرفت فقط در همین زبانه می‌ماند. پیش از بستن زبانه یا ورود به حساب، از داده‌هایتان پشتیبان بگیرید.
        </p>
      )}
      <div inert={status !== "ready"} hidden={status !== "ready" && owner !== undefined}>
        <OwnerContext.Provider key={owner === undefined ? "checking" : owner ?? "guest"} value={owner}>{children}</OwnerContext.Provider>
      </div>
    </>
  );
}
