'use client';

import {
  useEffect,
  useRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

export type ParallaxGradientTheme =
  | 'crimson'
  | 'bridge'
  | 'vital'
  | 'gratitude'
  | 'assist';

const THEME_CLASSES: Record<ParallaxGradientTheme, string> = {
  crimson: 'bg-gradient-crimson text-white',
  bridge: 'bg-gradient-bridge text-white',
  vital: 'bg-gradient-vital text-white',
  gratitude: 'bg-gradient-gratitude text-gratitude-ink',
  assist: 'bg-gradient-assist text-white',
};

/** Computes a bounded pixel translation for a parallax layer relative to viewport center. */
export function computeParallaxOffset(
  deltaFromCenter: number,
  viewportHeight: number,
  speed: number,
  maxOffset = 140,
): number {
  if (viewportHeight <= 0 || speed === 0) {
    return 0;
  }
  const raw = Math.round(deltaFromCenter * speed);
  if (Object.is(raw, -0)) {
    return 0;
  }
  return Math.max(-maxOffset, Math.min(maxOffset, raw));
}

export interface ParallaxSectionProps extends HTMLAttributes<HTMLElement> {
  theme?: ParallaxGradientTheme;
  children: ReactNode;
}

/** Full-width overflow-clipped container establishing a multi-layer parallax scene. */
export function ParallaxSection({
  theme,
  className = '',
  children,
  ...rest
}: ParallaxSectionProps) {
  const themeClass = theme ? THEME_CLASSES[theme] : '';

  return (
    <section
      className={`relative overflow-hidden ${themeClass} ${className}`}
      {...rest}
    >
      {children}
    </section>
  );
}

export interface ParallaxLayerProps extends HTMLAttributes<HTMLDivElement> {
  speed?: number;
  horizontalSpeed?: number;
  maxOffset?: number;
  children: ReactNode;
}

/** GPU-composited scroll-linked parallax layer using translate3d without React re-renders. */
export function ParallaxLayer({
  speed = 0.2,
  horizontalSpeed = 0,
  maxOffset = 140,
  className = '',
  children,
  style,
  ...rest
}: ParallaxLayerProps) {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = layerRef.current;
    if (!node || typeof window === 'undefined') {
      return;
    }

    const mediaQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    if (mediaQuery?.matches) {
      node.style.transform = 'translate3d(0px, 0px, 0px)';
      return;
    }

    let rafId = 0;
    let isVisible = true;

    const updateTransform = (): void => {
      rafId = 0;
      if (!isVisible) {
        return;
      }
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const elementCenter = rect.top + rect.height / 2;
      const deltaFromCenter = elementCenter - vh / 2;

      const yOffset = computeParallaxOffset(deltaFromCenter, vh, speed, maxOffset);
      const xOffset = computeParallaxOffset(
        deltaFromCenter,
        vh,
        horizontalSpeed,
        maxOffset,
      );
      node.style.transform = `translate3d(${xOffset}px, ${yOffset}px, 0px)`;
    };

    const scheduleUpdate = (): void => {
      if (rafId !== 0) {
        return;
      }
      rafId = window.requestAnimationFrame(updateTransform);
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            isVisible = entry.isIntersecting;
            if (isVisible) {
              scheduleUpdate();
            }
          }
        },
        {rootMargin: '250px 0px'},
      );
      observer.observe(node);
    }

    updateTransform();
    window.addEventListener('scroll', scheduleUpdate, {passive: true});
    window.addEventListener('resize', scheduleUpdate, {passive: true});

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      observer?.disconnect();
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [speed, horizontalSpeed, maxOffset]);

  return (
    <div
      ref={layerRef}
      className={`parallax-motion-layer will-change-transform ${className}`}
      style={{transform: 'translate3d(0px, 0px, 0px)', ...style}}
      {...rest}
    >
      {children}
    </div>
  );
}

/** Multi-plane organic SVG contours and glow orbs used across parallax sections. */
export function ParallaxAmbientOrbs({variant = 'crimson'}: {variant?: ParallaxGradientTheme}) {
  const accentHex =
    variant === 'vital'
      ? '#43c6ac'
      : variant === 'bridge'
        ? '#b06ab3'
        : variant === 'gratitude'
          ? '#6f0000'
          : variant === 'assist'
            ? '#3494e6'
            : '#ec6ead';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <ParallaxLayer speed={-0.18} horizontalSpeed={0.05} className="absolute -left-24 -top-24">
        <div
          className="h-96 w-96 rounded-full opacity-30 blur-3xl"
          style={{background: `radial-gradient(circle, ${accentHex}, transparent 70%)`}}
        />
      </ParallaxLayer>
      <ParallaxLayer speed={0.22} horizontalSpeed={-0.06} className="absolute -bottom-24 -right-24">
        <div
          className="h-[28rem] w-[28rem] rounded-full opacity-25 blur-3xl"
          style={{background: 'radial-gradient(circle, #4568dc, transparent 70%)'}}
        />
      </ParallaxLayer>
      <ParallaxLayer speed={0.12} className="absolute inset-0 opacity-20">
        <svg className="h-full w-full" viewBox="0 0 1200 600" fill="none" preserveAspectRatio="none">
          <path
            d="M-80 420C140 310 380 490 610 370C840 250 1020 380 1280 260"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1.5"
          />
          <path
            d="M-80 480C170 370 410 530 650 420C890 310 1050 430 1280 330"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
          />
        </svg>
      </ParallaxLayer>
    </div>
  );
}
