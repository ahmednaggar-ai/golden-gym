import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TRAINERS, whatsappLink } from '../../core/gym-data';
import { Icon } from '../../core/icon';
import { revealHead, scrollFx } from '../../core/scroll-fx';

@Component({
  selector: 'app-trainers',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './trainers.html',
  styleUrl: './trainers.scss',
})
export class Trainers {
  protected readonly trainers = TRAINERS;
  protected readonly totalYears = TRAINERS.reduce((sum, t) => sum + t.years, 0);
  protected readonly ptLink = whatsappLink('السلام عليكم، عايز أعرف تفاصيل التدريب الشخصي');

  constructor() {
    scrollFx((fx, { q, isDesktop, rtl }) => {
      const { gsap } = fx;
      const [section] = q('.trainers');
      const [track] = q('.track');
      const [marquee] = q('.marquee span');
      const cards = q('.coach');
      const [intro] = q('.intro');

      revealHead(fx, intro, rtl);
      gsap.from(q('.facts > div'), {
        y: 30,
        opacity: 0,
        stagger: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: q('.facts')[0], start: 'top 95%', end: 'top 70%', scrub: 1 },
      });

      if (!isDesktop) {
        // Mobile: native swipe carousel; cards unfold in sequence as the row scrolls into view,
        // and the outlined word drifts with the page.
        gsap.fromTo(
          cards,
          { clipPath: 'inset(0% 0% 100% 0% round 24px)', y: 60 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 24px)',
            y: 0,
            stagger: 0.12,
            ease: 'none',
            scrollTrigger: { trigger: track, start: 'top bottom', end: 'top 55%', scrub: 1 },
          },
        );
        gsap.fromTo(
          marquee,
          { xPercent: 0 },
          {
            xPercent: rtl ? 25 : -25,
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
        return;
      }

      // Desktop: pin, then vertical scroll drives the card track sideways while the giant
      // outlined word slides the opposite way (two depth planes) and the progress line fills.
      section.classList.add('is-horizontal');
      const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
      const dir = rtl ? 1 : -1;

      const horizontal = gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${distance() + window.innerHeight * 0.8}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })
        .to(track, { x: () => dir * distance() }, 0)
        .fromTo(marquee, { xPercent: 0 }, { xPercent: -dir * 30 }, 0)
        .fromTo(q('.fill'), { scaleX: 0 }, { scaleX: 1 }, 0);

      // Cards entering from the far edge swing open on their inner hinge while the photo inside
      // counter-drifts (parallax within the frame) and the name/details rise in. Each reveal
      // completes the moment the card is fully on screen, so a resting card is never half-faded.
      for (const card of cards) {
        const tl = gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: card,
              containerAnimation: horizontal,
              start: rtl ? 'right left' : 'left right',
              end: rtl ? 'left left' : 'right right',
              scrub: true,
            },
          })
          .from(card, {
            rotateY: rtl ? 45 : -45,
            scale: 0.85,
            transformOrigin: rtl ? '100% 50%' : '0% 50%',
          }, 0)
          .from(card.querySelectorAll('.name > *, .info > *'), { y: 24, opacity: 0, stagger: 0.05 }, 0.3);

        const portrait = card.querySelector('.portrait');
        if (portrait) {
          tl.from(portrait, { scale: 1.35, xPercent: rtl ? -12 : 12 }, 0);
        } else {
          tl.from(card.querySelector('.mono'), { xPercent: rtl ? -40 : 40, scale: 0.7 }, 0);
        }
      }

      // The first cards are already on screen when the pin starts: the whole track rises in
      // on the way to the pin (y/opacity only — x belongs to the horizontal timeline).
      gsap.fromTo(
        track,
        { y: 140, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: { trigger: section, start: 'top 85%', end: 'top top', scrub: 1 },
        },
      );

      return () => section.classList.remove('is-horizontal');
    });
  }

  protected bookLink(name: string): string {
    return whatsappLink(`السلام عليكم، عايز أحجز جلسة تدريب مع ${name}`);
  }
}
