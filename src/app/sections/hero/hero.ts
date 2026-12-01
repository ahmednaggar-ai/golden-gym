import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GYM, STATS } from '../../core/gym-data';
import { Icon } from '../../core/icon';
import { scrollFx, splitWords } from '../../core/scroll-fx';

@Component({
  selector: 'app-hero',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  protected readonly stats = STATS;
  protected readonly gym = GYM;

  constructor() {
    scrollFx((fx, { q, isDesktop, rtl }) => {
      const { gsap } = fx;
      const [hero] = q('.hero');
      const [photo] = q('.bg img');
      const words = splitWords(fx, q('h1')[0], false);
      const copy = q('.pill, .lead, .ctas, .perks');
      const away = rtl ? 1 : -1;

      gsap.set(q('h1')[0], { perspective: 800 });

      if (isDesktop) {
        // Cinematic curtain: the hero pins, the photo pushes in slowly (camera dolly) while the
        // foreground layers peel away faster, then the next section slides over it.
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: hero,
              start: 'clamp(bottom bottom)',
              end: '+=100%',
              pin: true,
              pinSpacing: false,
              scrub: 1,
            },
          })
          .to(photo, { scale: 1.28, yPercent: 8, duration: 1 }, 0)
          .to(q('.bg'), { opacity: 0.35, duration: 1 }, 0)
          .to(q('.scroll-hint'), { opacity: 0, duration: 0.1 }, 0)
          .to(words, { yPercent: -140, rotateX: 70, opacity: 0, stagger: 0.05, duration: 0.6 }, 0)
          .to(copy, { y: -100, opacity: 0, stagger: 0.05, duration: 0.5 }, 0.05)
          .to(q('.watermark'), { xPercent: 30 * away, opacity: 0, duration: 1 }, 0)
          .to(q('.float--a'), { y: -320, x: 80 * away, rotate: -8, opacity: 0, duration: 0.8 }, 0)
          .to(q('.float--b'), { y: -520, rotate: 10, opacity: 0, duration: 0.8 }, 0)
          .to(q('.stat'), { y: 140, opacity: 0, stagger: 0.06, duration: 0.5 }, 0.1)
          .to(q('.content, .stats-wrap'), { scale: 0.94, duration: 0.6 }, 0.4);
      } else {
        // Mobile: parallax only — text lifts away faster than the photo behind it.
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 },
          })
          .to(photo, { yPercent: 18, scale: 1.15 }, 0)
          .to(words, { yPercent: -80, opacity: 0, stagger: 0.03 }, 0)
          .to(copy, { y: -60, opacity: 0, stagger: 0.04 }, 0)
          .to(q('.watermark'), { xPercent: 20 * away }, 0);
      }
    });
  }
}
