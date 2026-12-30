"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { localizedPath, type PublicLocale } from "../../lib/public-site";
import { PUBLIC_NAV } from "./PublicHeader";
import styles from "./home-door.module.css";

const colors = [
  "#6d28d9",
  "#ea580c",
  "#2563eb",
  "#047857",
  "#14b8a6",
  "#9f1239",
  "#0f766e",
  "#f59e0b",
];
const brass = "#d6b17b";
function rgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

export function HomeDoor({ locale }: { locale: PublicLocale }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const replay = useRef(() => {});
  const cross = useRef<(enter: boolean) => void>(() => {});
  const [inside, setInside] = useState(false);
  const select = useRef<(index: number) => void>(() => {});
  const [active, setActive] = useState(-1);
  const fa = locale === "fa";
  useEffect(() => {
    if (!canvas.current) return;
    const el = canvas.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = matchMedia("(max-width: 860px)");
    let renderer: ReturnType<typeof import("./door-scene").createDoorRenderer> =
      null;
    let visible = false,
      disposed = false,
      loading = false,
      failed = false;
    let frame = 0,
      start = 0,
      last = 0,
      slow = 0,
      scale = 1;
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0;
    let color = rgb(brass),
      goal = color;
    let destination = 0,
      travel = 0,
      seconds = 0,
      animateUntil = 0;
    function tick(now: number) {
      frame = 0;
      if (!visible || document.hidden || !renderer) return;
      if (!start) start = now;
      const dt = last ? now - last : 16;
      last = now;
      const progress = reduce.matches ? 1 : Math.min(1, (now - start) / 2000);
      // Sync the light and dolly to the hinge, including on slow first paints.
      if (reduce.matches) seconds = 7;
      else if (progress < 1) seconds = progress * 2;
      else seconds = Math.max(2, seconds + Math.min(90, dt) / 1000);
      const step = reduce.matches ? 1 : Math.min(dt, 80) / 1180;
      if (progress === 1)
        travel += Math.max(-step, Math.min(step, destination - travel));
      const crossing = travel !== destination;
      // Lower the backing resolution once on devices missing the animation budget.
      if (
        (progress < 0.88 || crossing) &&
        progress > 0.14 &&
        scale === 1 &&
        dt > 37 &&
        ++slow >= 5
      ) {
        scale = 0.73;
        resize();
      }
      if (progress === 1 && !crossing && scale !== 1) {
        scale = 1;
        resize();
      }
      const k = reduce.matches ? 1 : 1 - Math.exp(-Math.min(dt, 60) / 75);
      x += (tx - x) * k;
      y += (ty - y) * k;
      let moving = Math.abs(tx - x) + Math.abs(ty - y) > 0.002;
      color = color.map((value, i) => {
        const next = value + (goal[i] - value) * k;
        if (Math.abs(next - goal[i]) < 0.003) return goal[i];
        moving = true;
        return next;
      });
      renderer.render(
        progress,
        reduce.matches ? 0 : x,
        reduce.matches ? 0 : y,
        document.documentElement.dataset.theme === "dark",
        color,
        seconds,
        travel,
      );
      if (el.dataset.ready !== "true") el.dataset.ready = "true";
      if (progress < 1 || moving || crossing || seconds < 4.1) wake();
      else if (!reduce.matches && (seconds < 7 || now < animateUntil)) {
        delay = window.setTimeout(wake, 36);
      } else last = 0;
    }
    let delay = 0;
    function wake() {
      window.clearTimeout(delay);
      if (!frame && renderer && visible && !document.hidden)
        frame = requestAnimationFrame(tick);
    }
    function resize() {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      const budget = narrow.matches ? 360000 : 840000;
      const d =
        scale *
        Math.min(
          Math.max(1.25, devicePixelRatio || 1),
          narrow.matches ? 1.65 : 2,
          Math.sqrt(budget / (w * h)),
        );
      const width = Math.round(w * d),
        height = Math.round(h * d);
      if (el.width !== width || el.height !== height) {
        el.width = width;
        el.height = height;
      }
      wake();
    }
    async function load() {
      if (
        loading ||
        renderer ||
        failed ||
        disposed ||
        !visible ||
        document.hidden
      )
        return;
      loading = true;
      const [image, skyline] = ["study", "horizon"].map((name) => {
        const img = new Image();
        img.decoding = "async";
        img.src =
          "/images/endoora-" +
          name +
          (narrow.matches ? "-small" : "") +
          ".webp";
        return img;
      });
      try {
        const [module] = await Promise.all([
          import("./door-scene"),
          image.decode(),
          skyline.decode(),
        ]);
        if (disposed || !visible) return;
        renderer = module.createDoorRenderer(el, image, skyline);
        if (!renderer) throw new Error("No WebGL context");
        resize();
        wake();
      } catch {
        if (!disposed) {
          failed = true;
          el.dataset.ready = "fallback";
        }
      } finally {
        loading = false;
      }
    }
    function lost(e: Event) {
      e.preventDefault();
      renderer = null;
      el.dataset.ready = "fallback";
    }
    function restore() {
      failed = false;
      void load();
    }
    function resume() {
      if (!document.hidden) {
        void load();
        wake();
      }
    }
    replay.current = () => {
      start = last = slow = seconds = destination = travel = animateUntil = 0;
      setInside(false);
      wake();
    };
    cross.current = (enter) => {
      destination = enter ? 1 : 0;
      setInside(enter);
      animateUntil = performance.now() + 6500;
      wake();
    };
    select.current = (index) => {
      goal = rgb(colors[index] ?? brass);
      wake();
    };
    const cleanups = Array.from(
      document.querySelectorAll<HTMLElement>("[data-home-inlay]"),
      (link) => {
        const enter = () => select.current(Number(link.dataset.homeInlay));
        const leave = () => select.current(-1);
        link.addEventListener("pointerenter", enter);
        link.addEventListener("pointerleave", leave);
        link.addEventListener("focus", enter);
        link.addEventListener("blur", leave);
        return () => {
          link.removeEventListener("pointerenter", enter);
          link.removeEventListener("pointerleave", leave);
          link.removeEventListener("focus", enter);
          link.removeEventListener("blur", leave);
        };
      },
    );
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) resume();
      else {
        cancelAnimationFrame(frame);
        frame = last = 0;
      }
    });
    const size = new ResizeObserver(resize);
    function move(e: PointerEvent) {
      if (reduce.matches) return;
      const b = el.getBoundingClientRect();
      tx = ((e.clientX - b.left) / b.width) * 2 - 1;
      ty = ((e.clientY - b.top) / b.height) * 2 - 1;
      wake();
    }
    function leave() {
      tx = ty = 0;
      wake();
    }
    function toggleView() {
      cross.current(!destination);
    }
    function exitView(e: KeyboardEvent) {
      if (e.key === "Escape" && destination) cross.current(false);
    }
    size.observe(el);
    visibility.observe(el);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("click", toggleView);
    document.addEventListener("keydown", exitView);
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", restore);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("endoora-theme", wake);
    reduce.addEventListener("change", wake);
    return () => {
      disposed = true;
      cleanups.forEach((fn) => fn());
      size.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(delay);
      renderer?.dispose();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("click", toggleView);
      document.removeEventListener("keydown", exitView);
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", restore);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("endoora-theme", wake);
      reduce.removeEventListener("change", wake);
    };
  }, []);
  return (
    <div className={styles.scene} data-inside={inside}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className={styles.controls}>
        {!inside && (
          <button
            className={styles.replay}
            type="button"
            onClick={() => replay.current()}
            aria-label={fa ? "پخش دوبارهٔ انیمیشن" : "Replay animation"}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 11a9 9 0 1 1 2 7M3 4v7h7" />
            </svg>
          </button>
        )}
        <button
          type="button"
          className={styles.visit}
          onClick={() => cross.current(!inside)}
          aria-label={
            inside
              ? fa
                ? "بازگشت به در"
                : "Return to the door"
              : fa
                ? "عبور از در"
                : "Step through the door"
          }
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path
              d={
                inside
                  ? "M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6"
                  : "M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"
              }
            />
          </svg>
        </button>
        {!inside && (
          <button
            className={styles.explore}
            type="button"
            onClick={() => {
              const next = active === PUBLIC_NAV.length - 1 ? -1 : active + 1;
              setActive(next);
              select.current(next);
            }}
          >
            {fa ? "کشف بخش‌ها" : "Explore"}{" "}
            <span aria-hidden="true">{fa ? "←" : "→"}</span>
          </button>
        )}
        {!inside && active >= 0 && (
          <Link
            className={styles.preview}
            aria-live="polite"
            href={localizedPath(locale, PUBLIC_NAV[active].path)}
          >
            {fa ? PUBLIC_NAV[active].fa : PUBLIC_NAV[active].en}
          </Link>
        )}
      </div>
    </div>
  );
}
