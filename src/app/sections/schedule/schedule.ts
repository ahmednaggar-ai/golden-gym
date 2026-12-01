import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { DAYS, Day, SCHEDULE } from '../../core/gym-data';
import { Icon } from '../../core/icon';
import { refreshScroll, revealHead, scrollFx, wipe } from '../../core/scroll-fx';

@Component({
  selector: 'app-schedule',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .list {
      display: grid;
      gap: 12px;
      max-width: 860px;
      margin: 0 auto;
    }
    .slot {
      display: grid;
      grid-template-columns: 90px 1fr auto auto;
      align-items: center;
      gap: 20px;
      padding: 18px 24px;
    }
    .time {
      font-family: var(--font-display);
      font-size: 1.8rem;
      color: var(--gold);
    }
    .name {
      font-weight: 700;
      font-size: 1.05rem;
    }
    .coach {
      color: var(--muted);
      font-size: 0.9rem;
    }
    .dur {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--muted);
      font-size: 0.85rem;
      --icon-size: 16px;
    }
    .btn {
      padding: 10px 18px;
      font-size: 0.75rem;
    }
    /* Mobile: compact two-line row — time | name + coach / duration | book */
    @media (max-width: 640px) {
      .slot {
        grid-template-columns: auto 1fr auto;
        grid-template-areas:
          'time info btn'
          'time dur btn';
        gap: 2px 14px;
        padding: 14px 16px;
      }
      .time {
        grid-area: time;
        font-size: 1.4rem;
        font-weight: 800;
      }
      .slot > div {
        grid-area: info;
      }
      .name {
        font-size: 0.95rem;
      }
      .coach {
        font-size: 0.8rem;
      }
      .dur {
        grid-area: dur;
        font-size: 0.78rem;
        --icon-size: 13px;
      }
      .btn {
        grid-area: btn;
        padding: 8px 14px;
      }
    }
  `,
  template: `
    <section class="section section--alt" id="schedule">
      <div class="container">
        <header class="section-head">
          <span class="eyebrow">جدول الحصص</span>
          <h2>مواعيد <span class="text-gold">الأسبوع</span></h2>
          <p>احضر أي حصة ضمن اشتراكك. الأماكن محدودة — احجز بدري.</p>
        </header>

        <div class="chips" role="tablist" aria-label="يوم الأسبوع">
          @for (day of days; track day) {
            <button
              type="button"
              role="tab"
              class="chip"
              [class.active]="day === selected()"
              [attr.aria-selected]="day === selected()"
              (click)="selected.set(day)"
            >
              {{ day }}
            </button>
          }
        </div>

        <div class="list" role="tabpanel">
          @for (slot of slots(); track slot.time + slot.name) {
            <div class="card slot">
              <span class="time">{{ slot.time }}</span>
              <div>
                <div class="name">{{ slot.name }}</div>
                <div class="coach">مع كابتن {{ slot.coach }}</div>
              </div>
              <span class="dur"><app-icon name="clock" /> {{ slot.duration }}</span>
              <a href="#contact" class="btn btn--outline">احجز</a>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class Schedule {
  protected readonly days = DAYS;
  protected readonly selected = signal<Day>(DAYS[0]);
  protected readonly slots = computed(() => SCHEDULE[this.selected()]);

  constructor() {
    // Different days have different row counts, which shifts every trigger below this section.
    effect(() => {
      this.slots();
      refreshScroll();
    });

    scrollFx((fx, { q, rtl }) => {
      const { gsap } = fx;
      const [from, to] = wipe(rtl);
      revealHead(fx, q('.section-head')[0], rtl);

      gsap.from(q('.chip'), {
        y: 40,
        opacity: 0,
        stagger: 0.05,
        ease: 'none',
        scrollTrigger: { trigger: q('.chips')[0], start: 'top 95%', end: 'top 70%', scrub: 1 },
      });

      // Each row is wiped open from the reading-start edge while its time slides in.
      for (const slot of q('.slot')) {
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: slot, start: 'top 95%', end: 'top 65%', scrub: 1 },
          })
          .fromTo(slot, { clipPath: from }, { clipPath: to }, 0)
          .from(slot.querySelector('.time'), { xPercent: rtl ? 80 : -80, opacity: 0 }, 0.15)
          .from(slot.querySelector('.dur'), { y: 20, opacity: 0 }, 0.4);
      }
    });
  }
}
