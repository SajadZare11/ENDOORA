"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchMyEntitlements, type EntitlementSnapshot } from "./marketplace";

const DEFAULT_SNAPSHOT: EntitlementSnapshot = {
  is_authenticated: false,
  is_premium: false,
  scopes: [],
  active_entitlements: [],
  credits: { ielts_mock: 0, ielts_human_review: 0 },
  ai_quota: { daily_limit: 2, used_today: 0, remaining_today: 2, resets_at: null },
  limits: { leitner_card_limit: 30, tamrin20_free_questions_per_skill: 10 },
  referral_code: "",
};

let cachedSnapshot: EntitlementSnapshot | null = null;
let inflightPromise: Promise<EntitlementSnapshot> | null = null;

export function invalidateEntitlementsCache() {
  cachedSnapshot = null;
  inflightPromise = null;
}

export function checkScopeInSnapshot(snapshot: EntitlementSnapshot | null, scope: string): boolean {
  if (!snapshot) return false;
  if (snapshot.scopes.includes("all_access")) return true;
  if (snapshot.scopes.includes(scope)) return true;
  if (scope === "tamrin20:grade12" && snapshot.scopes.includes("hs:grade12")) return true;
  if (scope === "active_class_perk" && snapshot.scopes.includes("self_study:all")) return true;
  return false;
}

async function resolveEntitlements(force: boolean): Promise<EntitlementSnapshot> {
  if (force) {
    cachedSnapshot = null;
    inflightPromise = null;
  }
  if (cachedSnapshot && !force) {
    return cachedSnapshot;
  }
  if (!inflightPromise) {
    inflightPromise = fetchMyEntitlements()
      .then((data) => {
        cachedSnapshot = data;
        return data;
      })
      .catch(() => DEFAULT_SNAPSHOT)
      .finally(() => {
        inflightPromise = null;
      });
  }
  return inflightPromise;
}

export function useEntitlements() {
  const [snapshot, setSnapshot] = useState<EntitlementSnapshot>(cachedSnapshot ?? DEFAULT_SNAPSHOT);
  const [loading, setLoading] = useState<boolean>(cachedSnapshot === null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await resolveEntitlements(true);
      setSnapshot(data);
      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    resolveEntitlements(false)
      .then((data) => {
        if (active) setSnapshot(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const hasScope = useCallback(
    (scope: string) => checkScopeInSnapshot(snapshot, scope),
    [snapshot]
  );

  return {
    snapshot,
    loading,
    isAuthenticated: snapshot.is_authenticated,
    isPremium: snapshot.is_premium,
    hasScope,
    aiQuota: snapshot.ai_quota,
    credits: snapshot.credits,
    limits: snapshot.limits,
    referralCode: snapshot.referral_code,
    refresh,
  };
}
