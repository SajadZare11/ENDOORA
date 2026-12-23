"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  DEFAULT_MEDIA_DRM_POLICY,
  fetchPublicMediaDrmPolicy,
  resolveLearnerWatermarkIdentity,
  type MediaDrmPolicy,
} from "@/lib/media-drm-client";

const SERVER_IDENTITY_SNAPSHOT = JSON.stringify({
  name: "کاربر اندورا",
  phone: "09••-•••-••••",
  userId: "END-LEARNER",
});

function subscribeToIdentityStorage(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function getClientIdentitySnapshot() {
  return JSON.stringify(resolveLearnerWatermarkIdentity());
}

function getServerIdentitySnapshot() {
  return SERVER_IDENTITY_SNAPSHOT;
}

export interface DynamicLearnerWatermarkProps {
  /** Which surface is rendering this overlay, so admin toggles can target each surface independently. */
  surface: "video" | "book" | "exam" | "preview";
  /** Optional policy override (used by Admin Media DRM Studio live preview). */
  overridePolicy?: MediaDrmPolicy;
  /** Optional explicit learner identity override. */
  identityOverride?: { name?: string; phone?: string; userId?: string; ip?: string };
  /** Extra label like lesson title or book ID. */
  assetLabel?: string;
}

const SAFE_JUMP_POSITIONS: Array<{ top: string; left: string }> = [
  { top: "14%", left: "16%" },
  { top: "22%", left: "64%" },
  { top: "48%", left: "34%" },
  { top: "68%", left: "18%" },
  { top: "74%", left: "62%" },
  { top: "36%", left: "72%" },
  { top: "58%", left: "50%" },
];

export function DynamicLearnerWatermark({
  surface,
  overridePolicy,
  identityOverride,
  assetLabel,
}: DynamicLearnerWatermarkProps) {
  const [fetchedPolicy, setFetchedPolicy] = useState<MediaDrmPolicy>(DEFAULT_MEDIA_DRM_POLICY);
  const [posIndex, setPosIndex] = useState(0);
  const [clockLabel, setClockLabel] = useState("");
  const policy = overridePolicy ?? fetchedPolicy;

  const clientIdentitySnapshot = useSyncExternalStore(
    subscribeToIdentityStorage,
    getClientIdentitySnapshot,
    getServerIdentitySnapshot
  );

  const identity = useMemo(() => {
    if (identityOverride) {
      return {
        name: identityOverride.name || "کاربر اندورا",
        phone: identityOverride.phone || "0912•••4821",
        userId: identityOverride.userId || "END-2048",
      };
    }
    return JSON.parse(clientIdentitySnapshot) as { name: string; phone: string; userId: string };
  }, [identityOverride, clientIdentitySnapshot]);

  useEffect(() => {
    if (overridePolicy) {
      return;
    }
    let mounted = true;
    void fetchPublicMediaDrmPolicy().then((loaded) => {
      if (mounted) setFetchedPolicy(loaded);
    });
    return () => {
      mounted = false;
    };
  }, [overridePolicy]);

  useEffect(() => {
    const updateClock = () => {
      try {
        setClockLabel(
          new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
        );
      } catch {
        setClockLabel(new Date().toISOString().slice(11, 19));
      }
    };
    updateClock();
    const intervalMs = Math.max(4, policy.watermark_jump_interval_sec || 12) * 1000;
    const timer = setInterval(() => {
      setPosIndex((prev) => (prev + 1) % SAFE_JUMP_POSITIONS.length);
      updateClock();
    }, intervalMs);
    return () => clearInterval(timer);
  }, [policy.watermark_jump_interval_sec]);

  const isSurfaceEnabled = useMemo(() => {
    if (!policy.watermark_enabled) return false;
    if (surface === "preview") return true;
    if (surface === "video") return policy.apply_to_video_player;
    if (surface === "book") return policy.apply_to_book_reader;
    if (surface === "exam") return policy.apply_to_exams;
    return true;
  }, [policy, surface]);

  const watermarkText = useMemo(() => {
    const fields = policy.watermark_fields || ["name", "phone", "user_id", "timestamp"];
    const parts: string[] = [];
    if (fields.includes("name")) parts.push(identity.name);
    if (fields.includes("phone")) parts.push(identity.phone);
    if (fields.includes("user_id")) parts.push(`ID:${identity.userId}`);
    if (fields.includes("ip")) parts.push(identityOverride?.ip || "IP:Verified");
    if (fields.includes("timestamp") && clockLabel) parts.push(clockLabel);
    if (assetLabel) parts.push(assetLabel);
    return parts.join(" • ") || "Endoora Protected Media";
  }, [policy.watermark_fields, identity, identityOverride?.ip, clockLabel, assetLabel]);

  if (!isSurfaceEnabled) return null;

  const opacity = Math.min(0.6, Math.max(0.04, policy.watermark_opacity ?? 0.18));
  const showFloating = policy.watermark_mode === "floating_jump" || policy.watermark_mode === "hybrid";
  const showTiled = policy.watermark_mode === "diagonal_tiled" || policy.watermark_mode === "hybrid";
  const pos = SAFE_JUMP_POSITIONS[posIndex] || SAFE_JUMP_POSITIONS[0];
  const isLightSurface = surface === "book" || surface === "exam";

  return (
    <div
      aria-hidden="true"
      data-testid={`dynamic-watermark-${surface}`}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        userSelect: "none",
        overflow: "hidden",
        zIndex: 25,
      }}
    >
      {showTiled && (
        <div
          style={{
            position: "absolute",
            inset: "-40%",
            width: "180%",
            height: "180%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-around",
            transform: "rotate(-24deg)",
            opacity: Math.max(0.05, opacity * 0.65),
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div
              key={row}
              style={{
                display: "flex",
                justifyContent: "space-around",
                whiteSpace: "nowrap",
                fontSize: "0.78rem",
                fontWeight: 700,
                color: isLightSurface ? "#0f172a" : "#ffffff",
                textShadow: isLightSurface ? "none" : "0 1px 2px rgba(0,0,0,0.8)",
                letterSpacing: "0.04em",
              }}
            >
              <span>{watermarkText}</span>
              <span>{watermarkText}</span>
              <span>{watermarkText}</span>
            </div>
          ))}
        </div>
      )}

      {showFloating && (
        <div
          style={{
            position: "absolute",
            top: pos.top,
            left: pos.left,
            transform: "translate(-50%, -50%)",
            transition: "top 0.9s ease, left 0.9s ease",
            opacity: Math.min(0.85, opacity + 0.2),
            background: isLightSurface ? "rgba(15, 23, 42, 0.08)" : "rgba(2, 6, 23, 0.55)",
            color: isLightSurface ? "#0f172a" : "#f8fafc",
            border: isLightSurface ? "1px solid rgba(15, 23, 42, 0.14)" : "1px solid rgba(255, 255, 255, 0.2)",
            padding: "4px 10px",
            borderRadius: "6px",
            fontSize: "0.72rem",
            fontWeight: 700,
            whiteSpace: "nowrap",
            backdropFilter: "blur(2px)",
          }}
        >
          {watermarkText}
        </div>
      )}
    </div>
  );
}
