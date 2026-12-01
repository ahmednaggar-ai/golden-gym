import { PricePipe } from '../../core/price.pipe';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PLANS, Plan } from '../../core/gym-data';
import { Icon } from '../../core/icon';
import { revealHead, scrollFx, sideOf } from '../../core/scroll-fx';

const ANNUAL_DISCOUNT = 0.2;

@Component({
  selector: 'app-pricing',
  imports: [Icon, PricePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .toggle {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 14px;
      margin-bottom: 48px;
      font-weight: 600;
      color: var(--muted);
    }
    .toggle .on {
      color: var(--text);
    }
    .switch {
      width: 56px;
      height: 30px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      position: relative;
      cursor: pointer;
    }
    .switch::after {
      content: '';
      position: absolute;
      top: 3px;
      inset-inline-start: 3px;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: var(--gold);
      transition: transform 0.25s;
    }
    .switch[aria-checked='true']::after {
      transform: translateX(26px);
    }
    :host-context([dir='rtl']) .switch[aria-checked='true']::after {
      transform: translateX(-26px);
    }
    .save {
      padding: 3px 10px;
      border-radius: 999px;
      background: rgba(61, 214, 140, 0.12);
      color: var(--success);
      font-size: 0.75rem;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 24px;
      align-items: stretch;
    }
    .plan {
      position: relative;
      display: flex;
      flex-direction: column;
      padding: 36px 32px;
    }
    .plan.featured {
      border-color: var(--gold);
      background: linear-gradient(180deg, rgba(212, 165, 55, 0.12), var(--surface) 45%);
      box-shadow: 0 30px 60px -30px rgba(212, 165, 55, 0.45);
    }
    .tag {
      position: absolute;
      top: -13px;
      left: 50%;
      transform: translateX(-50%);
      padding: 4px 14px;
      border-radius: 999px;
      background: var(--gold-gradient);
      color: #111;
      font-size: 0.7rem;
      font-weight: 800;
    }
    h3 {
      font-size: 2.2rem;
    }
    .tagline {
      color: var(--muted);
      font-size: 0.9rem;
    }
    .price {
      margin: 24px 0;
      font-family: var(--font-display);
      font-size: 2.8rem;
      line-height: 1;
    }
    .price small {
      font-family: var(--font-body);
      font-size: 0.9rem;
      color: var(--muted);
    }
    ul {
      list-style: none;
      padding: 0;
      margin: 0 0 32px;
      display: grid;
      gap: 12px;
      flex: 1;
    }
    li {
      display: flex;
      gap: 10px;
      font-size: 0.95rem;
      --icon-size: 18px;
    }
    li app-icon {
      color: var(--gold);
      flex-shrink: 0;
      margin-top: 3px;
    }
    @media (max-width: 640px) {
      .grid {
        gap: 18px;
      }
      .plan {
        padding: 28px 22px;
      }
      .price {
        margin: 16px 0;
        font-size: 2.4rem;
      }
      ul {
        margin-bottom: 24px;
        gap: 10px;
      }
      li {
        font-size: 0.9rem;
      }
    }
  `,
  template: `
    <section class="section section--alt" id="pricing">
      <div class="container">
        <header class="section-head">
          <span class="eyebrow">الاشتراكات</span>
          <h2>اختار <span class="text-gold">اشتراكك</span></h2>
          <p>بدون رسوم اشتراك وبدون مصاريف مخفية. وتقدر تجرّب حصة مجانية قبل ما تشترك.</p>
        </header>

        <div class="toggle">
          <span [class.on]="!annual()">شهري</span>
          <button
            type="button"
            class="switch"
            role="switch"
            aria-label="اشتراك سنوي"
            [attr.aria-checked]="annual()"
            (click)="annual.set(!annual())"
          ></button>
          <span [class.on]="annual()">سنوي</span>
          <span class="save">وفّر 20%</span>
        </div>

        <div class="grid">
          @for (plan of plans; track plan.name) {
            <article class="card plan" [class.featured]="plan.featured">
              @if (plan.featured) {
                <span class="tag">الأكثر طلبًا</span>
              }
              <h3>{{ plan.name }}</h3>
              <p class="tagline">{{ plan.tagline }}</p>
              <div class="price">
                {{ price(plan) | price }}
                <small>/ شهريًا{{ annual() ? '، بالدفع السنوي' : '' }}</small>
              </div>
              <ul>
                @for (f of plan.features; track f) {
                  <li><app-icon name="check" /> {{ f }}</li>
                }
              </ul>
              <a
                href="#contact"
                class="btn btn--block"
                [class.btn--gold]="plan.featured"
                [class.btn--outline]="!plan.featured"
              >
                اشترك في {{ plan.name }}
              </a>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class Pricing {
  protected readonly plans = PLANS;
  protected readonly annual = signal(false);

  constructor() {
    scrollFx((fx, { q, isDesktop, rtl }) => {
      const { gsap } = fx;
      const [grid] = q('.grid');
      const plans = q('.plan');
      revealHead(fx, q('.section-head')[0], rtl);
      gsap.set(grid, { perspective: 1600 });

      gsap.from(q('.toggle > *'), {
        y: 30,
        opacity: 0,
        stagger: 0.06,
        ease: 'none',
        scrollTrigger: { trigger: q('.toggle')[0], start: 'top 95%', end: 'top 75%', scrub: 1 },
      });

      if (isDesktop) {
        // A fanned deck: side plans start tucked behind the centre and swing outward in 3D,
        // while the featured plan rises from below.
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: grid, start: 'top 95%', end: 'top 30%', scrub: 1 },
        });
        for (const plan of plans) {
          const side = sideOf(plan);
          tl.from(
            plan,
            side === 0
              ? { y: 240, scale: 0.8, rotateX: 35, opacity: 0, transformOrigin: '50% 100%' }
              : { xPercent: side * -70, z: -420, rotateY: side * -55, opacity: 0 },
            0,
          );
        }
        tl.from(q('.plan li'), { x: rtl ? 30 : -30, opacity: 0, stagger: 0.015 }, 0.45);
        return;
      }

      for (const plan of plans) {
        gsap.from(plan, {
          rotateX: 40,
          y: 120,
          opacity: 0,
          transformOrigin: '50% 100%',
          ease: 'none',
          scrollTrigger: { trigger: plan, start: 'top bottom', end: 'top 60%', scrub: 1 },
        });
      }
    });
  }

  protected price(plan: Plan): number {
    return this.annual() ? Math.round(plan.monthly * (1 - ANNUAL_DISCOUNT)) : plan.monthly;
  }
}
