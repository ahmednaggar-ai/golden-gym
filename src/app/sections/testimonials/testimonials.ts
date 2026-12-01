import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TESTIMONIALS } from '../../core/gym-data';
import { Icon } from '../../core/icon';
import { revealHead, scrollFx } from '../../core/scroll-fx';

@Component({
  selector: 'app-testimonials',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px;
    }
    figure {
      margin: 0;
      padding: 32px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .stars {
      display: flex;
      gap: 2px;
      color: var(--gold);
      --icon-size: 18px;
    }
    blockquote {
      margin: 0;
      font-size: 1.05rem;
      flex: 1;
    }
    figcaption {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: var(--gold-gradient);
      color: #111;
      display: grid;
      place-items: center;
      font-weight: 800;
    }
    small {
      display: block;
      color: var(--gold);
      font-size: 0.8rem;
      font-weight: 600;
    }
  `,
  template: `
    <section class="section" id="testimonials">
      <div class="container">
        <header class="section-head">
          <span class="eyebrow">قصص نجاح</span>
          <h2>آراء <span class="text-gold">المشتركين</span></h2>
        </header>
        <div class="grid">
          @for (t of testimonials; track t.name) {
            <figure class="card">
              <div class="stars" aria-label="5 من 5 نجوم">
                @for (s of [1, 2, 3, 4, 5]; track s) {
                  <app-icon name="star" />
                }
              </div>
              <blockquote>«{{ t.quote }}»</blockquote>
              <figcaption>
                <span class="avatar" aria-hidden="true">{{ t.initials }}</span>
                <span>
                  <strong>{{ t.name }}</strong>
                  <small>{{ t.result }}</small>
                </span>
              </figcaption>
            </figure>
          }
        </div>
      </div>
    </section>
  `,
})
export class Testimonials {
  protected readonly testimonials = TESTIMONIALS;

  constructor() {
    scrollFx((fx, { q, isDesktop, rtl }) => {
      const { gsap } = fx;
      const [grid] = q('.grid');
      const cards = q('figure');
      const hinge = rtl ? '100% 50%' : '0% 50%';
      const flip = { rotateY: rtl ? -95 : 95, rotateX: 12, z: -200, opacity: 0, transformOrigin: hinge };
      revealHead(fx, q('.section-head')[0], rtl);
      gsap.set(grid, { perspective: 1600 });

      if (isDesktop) {
        // Cards flip open on their reading-start hinge, one after another, like pages turning.
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: grid, start: 'top 90%', end: 'top 30%', scrub: 1 },
        });
        cards.forEach((card, i) => tl.from(card, flip, i * 0.18));
        tl.from(q('.stars app-icon'), { scale: 0, rotate: -90, stagger: 0.01 }, 0.45);
        return;
      }

      for (const card of cards) {
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 60%', scrub: 1 },
          })
          .from(card, flip)
          .from(card.querySelectorAll('.stars app-icon'), { scale: 0, stagger: 0.05 }, 0.5);
      }
    });
  }
}
