import { DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';

/**
 * Scroll-driven animation infrastructure (GSAP + ScrollTrigger).
 *
 * - GSAP is lazy-loaded in the browser only (never during SSR) and kept out of the initial bundle.
 * - Each component calls `scrollFx()` with a setup function. The setup runs after hydration inside a
 *   `gsap.matchMedia()` context scoped to the component, so every tween, ScrollTrigger, pin and
 *   SplitText it creates is reverted automatically on breakpoint change or component destroy.
 * - Setups only run when the user has not asked for reduced motion.
 */

type Gsap = typeof import('gsap').gsap;
type MatchMedia = ReturnType<Gsap['matchMedia']>;

export interface Fx {
  gsap: Gsap;
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
  SplitText: typeof import('gsap/SplitText').SplitText;
}

export interface FxScope {
  /** The component's host element. */
  root: HTMLElement;
  /** Wide screens get pinning, horizontal scroll and heavier 3D; small screens get lighter scrubs. */
  isDesktop: boolean;
  /** True when the page direction is right-to-left (mirrors horizontal motion). */
  rtl: boolean;
  /** `querySelectorAll` scoped to the component. */
  q<T extends HTMLElement = HTMLElement>(selector: string): T[];
}

export type FxSetup = (fx: Fx, scope: FxScope) => void | (() => void);

const MOTION = '(prefers-reduced-motion: no-preference)';
const DESKTOP = `(min-width: 900px) and ${MOTION}`;
const MOBILE = `(max-width: 899px) and ${MOTION}`;
const HEADER_OFFSET = 72;

let loader: Promise<Fx> | undefined;
let refreshTimer: ReturnType<typeof setTimeout> | undefined;

/** Loads and registers GSAP + plugins once. Browser only. */
export function loadFx(): Promise<Fx> {
  loader ??= Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('gsap/SplitText'),
    import('gsap/ScrollToPlugin'),
  ]).then(([{ gsap }, { ScrollTrigger }, { SplitText }, { ScrollToPlugin }]) => {
    gsap.registerPlugin(ScrollTrigger, SplitText, ScrollToPlugin);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const fx: Fx = { gsap, ScrollTrigger, SplitText };
    installAnchorScrolling(fx);
    document.fonts?.ready.then(refreshScroll);
    return fx;
  });
  return loader;
}

/**
 * Registers scroll animations for the calling component. Must be called in an injection context
 * (a field initializer or constructor).
 */
export function scrollFx(setup: FxSetup): void {
  const root = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  let mm: MatchMedia | undefined;
  let destroyed = false;

  afterNextRender(() => {
    loadFx().then((fx) => {
      if (destroyed) return;
      mm = fx.gsap.matchMedia(root);
      mm.add({ desktop: DESKTOP, mobile: MOBILE }, (ctx) => {
        const { desktop, mobile } = ctx.conditions as { desktop: boolean; mobile: boolean };
        if (!desktop && !mobile) return; // reduced motion: leave the page in its natural state
        return setup(fx, {
          root,
          isDesktop: desktop,
          rtl: getComputedStyle(root).direction === 'rtl',
          q: (selector) => Array.from(root.querySelectorAll(selector)),
        });
      });
      refreshScroll();
    });
  });

  inject(DestroyRef).onDestroy(() => {
    destroyed = true;
    mm?.revert();
  });
}

/**
 * Recalculates every trigger's start/end (debounced). Call after content changes height,
 * e.g. filtering a list. Also drops triggers whose element has left the DOM.
 */
export function refreshScroll(): void {
  if (!loader) return;
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    loader!.then(({ ScrollTrigger }) => {
      for (const t of ScrollTrigger.getAll()) {
        if (t.trigger && !t.trigger.isConnected) {
          t.animation?.kill();
          t.kill();
        }
      }
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
  }, 60);
}

/** clip-path values for a wipe that reveals from the reading-start edge. */
export function wipe(rtl: boolean): [from: string, to: string] {
  return rtl ? ['inset(0% 0% 0% 100%)', 'inset(0% 0% 0% 0%)'] : ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)'];
}

/** -1, 0 or 1: which side of its parent's center the element sits on (drives mirrored 3D tilts). */
export function sideOf(el: HTMLElement): number {
  const parent = el.parentElement!.getBoundingClientRect();
  const box = el.getBoundingClientRect();
  const delta = box.left + box.width / 2 - (parent.left + parent.width / 2);
  return Math.abs(delta) < box.width * 0.25 ? 0 : Math.sign(delta);
}

/**
 * Splits a heading into words (never characters: that would break Arabic letter joining)
 * inside overflow masks, and returns the word elements.
 */
export function splitWords({ SplitText }: Fx, el: Element, masked = true): Element[] {
  return SplitText.create(el, {
    type: 'words',
    wordsClass: 'split-word',
    ...(masked ? { mask: 'words' as const } : {}),
  }).words;
}

/** Scrubbed reveal for a `.section-head` block: eyebrow wipe → masked words rise → paragraph. */
export function revealHead(fx: Fx, head: Element | null | undefined, rtl: boolean): void {
  if (!head) return;
  const { gsap } = fx;
  const eyebrow = head.querySelector('.eyebrow');
  const title = head.querySelector('h2');
  const text = head.querySelector('p');

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: head, start: 'top 92%', end: 'top 50%', scrub: 1 },
  });
  if (eyebrow) {
    const [from, to] = wipe(rtl);
    tl.fromTo(eyebrow, { clipPath: from }, { clipPath: to, duration: 0.4 }, 0);
  }
  if (title) {
    tl.from(
      splitWords(fx, title),
      { yPercent: 115, rotate: rtl ? -6 : 6, opacity: 0, stagger: 0.07, duration: 0.5 },
      0.1,
    );
  }
  if (text) {
    tl.from(text, { y: 28, opacity: 0, duration: 0.5 }, 0.4);
  }
}

/**
 * Smooth in-page anchor navigation driven by GSAP (CSS `scroll-behavior: smooth` fights
 * ScrollTrigger's refresh, so it is turned off). Pinned targets resolve to their pin spacer.
 */
function installAnchorScrolling({ gsap }: Fx): void {
  document.documentElement.style.scrollBehavior = 'auto';
  const motion = window.matchMedia(MOTION);

  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest?.('a[href^="#"]');
    const hash = link?.getAttribute('href');
    if (!hash || hash === '#' || event.defaultPrevented) return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    const spacer = target.parentElement?.classList.contains('pin-spacer')
      ? target.parentElement
      : target;
    gsap.to(window, {
      scrollTo: { y: spacer, offsetY: hash === '#top' ? 0 : HEADER_OFFSET, autoKill: true },
      duration: motion.matches ? 1.2 : 0,
      ease: 'power3.inOut',
      overwrite: true,
    });
  });
}
