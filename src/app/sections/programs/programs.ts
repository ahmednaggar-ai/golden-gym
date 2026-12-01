import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PROGRAMS, whatsappLink } from '../../core/gym-data';
import { Icon } from '../../core/icon';
import { revealHead, scrollFx } from '../../core/scroll-fx';

@Component({
  selector: 'app-programs',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './programs.html',
  styleUrl: './programs.scss',
})
export class Programs {
  protected readonly programs = PROGRAMS;
  protected readonly levels = [1, 2, 3, 4, 5];
  /** Index of the expanded panel. */
  protected readonly active = signal(0);

  constructor() {
    scrollFx((fx, { q, isDesktop, rtl }) => {
      const { gsap, ScrollTrigger } = fx;
      const [section] = q('.programs');
      const panels = q('.panel');
      revealHead(fx, q('.head')[0], rtl);

      if (!isDesktop) {
        // Mobile: each accordion row is unveiled by a clip-path wipe as it scrolls in.
        for (const panel of panels) {
          gsap.fromTo(
            panel,
            { clipPath: 'inset(0% 0% 100% 0% round 22px)', y: 40 },
            {
              clipPath: 'inset(0% 0% 0% 0% round 22px)',
              y: 0,
              ease: 'none',
              scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top 75%', scrub: 1 },
            },
          );
        }
        return;
      }

      // Desktop: panels rise from below in a staggered wave with their photos zooming out…
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: q('.panels')[0], start: 'top bottom', end: 'top 35%', scrub: 1 },
        })
        .fromTo(
          panels,
          { yPercent: 45, clipPath: 'inset(100% 0% 0% 0% round 22px)' },
          { yPercent: 0, clipPath: 'inset(0% 0% 0% 0% round 22px)', stagger: 0.08 },
        )
        .from(q('.panel img'), { scale: 1.5, stagger: 0.08 }, 0);

      // …then the section pins and scrolling walks through the programs one by one.
      // Scrolling back up walks back. Hover/click still works at any point.
      section.classList.add('is-pinned');
      const steps = panels.length;
      let last = -1;
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${window.innerHeight * 0.45 * steps}`,
        pin: true,
        anticipatePin: 1,
        onUpdate: ({ progress }) => {
          const index = Math.min(steps - 1, Math.floor(progress * steps));
          if (index !== last) {
            last = index;
            this.active.set(index);
          }
        },
      });

      return () => section.classList.remove('is-pinned');
    });
  }

  protected select(index: number): void {
    this.active.set(index);
  }

  protected pad(n: number): string {
    return String(n).padStart(2, '0');
  }

  protected bookLink(title: string): string {
    return whatsappLink(`السلام عليكم، عايز أحجز حصة تجربة مجانية في برنامج ${title}`);
  }
}
