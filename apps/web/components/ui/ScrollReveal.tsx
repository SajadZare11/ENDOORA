"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import styles from "./scroll-reveal.module.css";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface ScrollRevealOptions {
  /** Reveal delay on desktop in ms. */
  delay?: number;
  /** Reveal delay on mobile (<= 54rem) in ms. Defaults to 0 for snappy touch scrolling. */
  mobileDelay?: number;
  /** Upward travel distance on desktop in px. */
  distance?: number;
  /** Upward travel distance on mobile in px. */
  mobileDistance?: number;
  /** Animation duration on desktop in ms. */
  duration?: number;
  /** Animation duration on mobile in ms. */
  mobileDuration?: number;
  /** Stagger step in ms when using group mode (`staggerChildren`). */
  stagger?: number;
  /** Maximum number of staggered children used to compute cleanup timing in group mode. */
  staggerCount?: number;
  /** IntersectionObserver threshold (0..1). */
  threshold?: number;
  /** IntersectionObserver rootMargin. */
  rootMargin?: string;
  /** Animate gently even if already visible inside the initial viewport on mount. */
  revealOnLoad?: boolean;
  /** Disable scroll reveal completely (element stays immediately visible). */
  disabled?: boolean;
}

export function buildRevealStyle(
  options: ScrollRevealOptions,
  baseStyle?: CSSProperties,
): CSSProperties {
  const vars: Record<string, string> = {};
  if (options.delay !== undefined) vars["--reveal-delay"] = `${options.delay}ms`;
  if (options.mobileDelay !== undefined) {
    vars["--reveal-delay-mobile"] = `${options.mobileDelay}ms`;
  }
  if (options.distance !== undefined) vars["--reveal-y"] = `${options.distance}px`;
  if (options.mobileDistance !== undefined) {
    vars["--reveal-y-mobile"] = `${options.mobileDistance}px`;
  }
  if (options.duration !== undefined) {
    vars["--reveal-duration"] = `${options.duration}ms`;
  }
  if (options.mobileDuration !== undefined) {
    vars["--reveal-duration-mobile"] = `${options.mobileDuration}ms`;
  }
  if (options.stagger !== undefined) {
    vars["--reveal-stagger"] = `${options.stagger}ms`;
  }
  return { ...baseStyle, ...(vars as CSSProperties) };
}

/**
 * Progressive-enhancement scroll reveal hook.
 * - SSR renders fully visible HTML (zero SEO / no-JS risk).
 * - Before first client paint, arms below-the-fold elements via `data-reveal="hidden"`.
 * - Reveals once via IntersectionObserver, then transitions to `data-reveal="done"` so
 *   hover transforms and stacking contexts are never obstructed after arrival.
 */
export function useScrollReveal<T extends HTMLElement = HTMLElement>(
  options: ScrollRevealOptions = {},
): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  const {
    delay = 0,
    duration = 480,
    stagger = 55,
    staggerCount = 0,
    threshold = 0.15,
    rootMargin = "0px 0px -4% 0px",
    revealOnLoad = false,
    disabled = false,
  } = options;

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (disabled) {
      delete el.dataset.reveal;
      return;
    }

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      el.dataset.reveal = "done";
      return;
    }

    const rect = el.getBoundingClientRect();
    const viewportHeight =
      window.innerHeight || document.documentElement.clientHeight || 0;

    // Already scrolled above the viewport (e.g. restored scroll or hash jump)
    if (rect.bottom <= 0) {
      el.dataset.reveal = "done";
      return;
    }

    let raf1 = 0;
    let raf2 = 0;
    let doneTimer = 0;
    const totalDuration =
      duration + delay + Math.max(0, staggerCount - 1) * stagger + 140;

    const triggerReveal = () => {
      el.dataset.reveal = "visible";
      doneTimer = window.setTimeout(() => {
        el.dataset.reveal = "done";
      }, totalDuration);
    };

    const alreadyInView = rect.top < viewportHeight * 0.92;

    if (alreadyInView && !revealOnLoad) {
      el.dataset.reveal = "done";
      return;
    }

    el.dataset.reveal = "hidden";

    if (alreadyInView && revealOnLoad) {
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(triggerReveal);
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
        window.clearTimeout(doneTimer);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            observer.disconnect();
            triggerReveal();
            break;
          }
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(doneTimer);
    };
  }, [
    delay,
    disabled,
    duration,
    revealOnLoad,
    rootMargin,
    stagger,
    staggerCount,
    threshold,
  ]);

  return ref;
}

export const scrollRevealClass = styles.reveal;
export const scrollRevealGroupClass = styles.revealGroup;

export interface ScrollRevealProps
  extends ScrollRevealOptions,
    Omit<HTMLAttributes<HTMLElement>, "children"> {
  as?: ElementType;
  staggerChildren?: boolean;
  children: ReactNode;
  [dataAttr: `data-${string}`]: string | number | boolean | undefined;
}

export function ScrollReveal({
  as: Component = "div",
  staggerChildren = false,
  delay,
  mobileDelay,
  distance,
  mobileDistance,
  duration,
  mobileDuration,
  stagger,
  staggerCount,
  threshold,
  rootMargin,
  revealOnLoad,
  disabled,
  className,
  style,
  children,
  ...rest
}: ScrollRevealProps) {
  const ref = useScrollReveal<HTMLElement>({
    delay,
    mobileDelay,
    distance,
    mobileDistance,
    duration,
    mobileDuration,
    stagger,
    staggerCount,
    threshold,
    rootMargin,
    revealOnLoad,
    disabled,
  });

  const baseClass = staggerChildren ? styles.revealGroup : styles.reveal;
  const combinedClass = className ? `${baseClass} ${className}` : baseClass;
  const mergedStyle = buildRevealStyle(
    {
      delay,
      mobileDelay,
      distance,
      mobileDistance,
      duration,
      mobileDuration,
      stagger,
    },
    style,
  );

  return (
    <Component
      ref={ref}
      className={combinedClass}
      style={mergedStyle}
      {...rest}
    >
      {children}
    </Component>
  );
}
