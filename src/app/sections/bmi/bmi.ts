import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { revealHead, scrollFx } from '../../core/scroll-fx';

interface BmiBand {
  max: number;
  label: string;
  color: string;
  advice: string;
}

const BANDS: BmiBand[] = [
  {
    max: 18.5,
    label: 'نقص في الوزن',
    color: '#7fd4e8',
    advice: 'برنامج كمال الأجسام مع الماس جينر هيساعدوك تزوّد وزنك بشكل صحي.',
  },
  {
    max: 25,
    label: 'وزن مثالي',
    color: '#3dd68c',
    advice: 'بداية ممتازة! تمارين القوة مع البروتين هيوصلوك للمستوى اللي بعده.',
  },
  {
    max: 30,
    label: 'زيادة في الوزن',
    color: '#f2cf6b',
    advice: 'حصص الـ HIIT مع نظام غذائي من الكابتن أسرع طريق للنتيجة.',
  },
  {
    max: Infinity,
    label: 'سمنة',
    color: '#e5484d',
    advice: 'ابدأ بتقييم مجاني — الكباتن هيعملولك خطة آمنة ومتدرجة.',
  },
];

@Component({
  selector: 'app-bmi',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .wrap {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 56px;
      align-items: center;
    }
    .copy h2 {
      font-size: clamp(2.4rem, 5vw, 3.6rem);
      margin: 12px 0 16px;
    }
    .copy p {
      color: var(--muted);
    }
    .eyebrow {
      color: var(--gold);
      font-size: 0.8rem;
      font-weight: 700;
    }
    table {
      width: 100%;
      margin-top: 28px;
      border-collapse: collapse;
      font-size: 0.9rem;
    }
    td {
      padding: 10px 0;
      border-bottom: 1px solid var(--border);
    }
    td:last-child {
      text-align: left;
      color: var(--muted);
    }
    .dot {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      margin-inline-end: 10px;
    }
    form {
      padding: 32px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
    }
    .result {
      grid-column: 1 / -1;
      padding: 20px;
      border-radius: var(--radius-sm);
      background: var(--bg);
      border-inline-start: 4px solid var(--band);
    }
    .value {
      font-family: var(--font-display);
      font-size: 3rem;
      line-height: 1;
    }
    .label {
      color: var(--band);
      font-weight: 700;
      margin-inline-start: 10px;
    }
    .result p {
      color: var(--muted);
      font-size: 0.9rem;
      margin-top: 8px;
    }
    @media (max-width: 860px) {
      .wrap {
        grid-template-columns: 1fr;
      }
    }
  `,
  template: `
    <section class="section section--alt" id="bmi">
      <div class="container wrap">
        <div class="copy">
          <span class="eyebrow">اعرف أرقامك</span>
          <h2>حاسبة <span class="text-gold">كتلة الجسم</span></h2>
          <p>
            مؤشر كتلة الجسم (BMI) نقطة بداية سريعة. احجز تقييم مجاني لقياس كامل لتكوين
            جسمك مع واحد من الكباتن.
          </p>
          <table>
            <tbody>
              @for (b of bands; track b.label; let i = $index) {
                <tr>
                  <td><span class="dot" [style.background]="b.color"></span>{{ b.label }}</td>
                  <td>{{ range(i) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <form class="card" (submit)="$event.preventDefault()">
          <div class="field">
            <label for="bmi-height">الطول (سم)</label>
            <input
              id="bmi-height"
              type="number"
              min="100"
              max="250"
              [value]="height()"
              (input)="height.set(num($event))"
            />
          </div>
          <div class="field">
            <label for="bmi-weight">الوزن (كجم)</label>
            <input
              id="bmi-weight"
              type="number"
              min="30"
              max="300"
              [value]="weight()"
              (input)="weight.set(num($event))"
            />
          </div>
          @if (bmi(); as value) {
            <div class="result" [style.--band]="band()!.color" aria-live="polite">
              <span class="value">{{ value | number: '1.1-1' }}</span>
              <span class="label">{{ band()!.label }}</span>
              <p>{{ band()!.advice }}</p>
            </div>
          } @else {
            <div class="result" style="--band: var(--border)">
              <p>اكتب طولك ووزنك عشان تعرف مؤشر كتلة جسمك.</p>
            </div>
          }
          <a href="#contact" class="btn btn--gold" style="grid-column: 1 / -1">
            احجز تقييم مجاني
          </a>
        </form>
      </div>
    </section>
  `,
})
export class Bmi {
  protected readonly bands = BANDS;
  protected readonly height = signal(175);
  protected readonly weight = signal(75);

  constructor() {
    scrollFx((fx, { q, isDesktop, rtl }) => {
      const { gsap } = fx;
      const [section] = q('section');
      const [copy] = q('.copy');
      const [form] = q('form');
      gsap.set(q('.wrap'), { perspective: 1400 });

      // Same reveal as other section headings (this block has no .section-head wrapper).
      revealHead(fx, copy, rtl);
      gsap.from(q('tr'), {
        x: rtl ? 50 : -50,
        opacity: 0,
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: { trigger: q('table')[0], start: 'top 92%', end: 'top 60%', scrub: 1 },
      });

      if (isDesktop) {
        // Two depth planes: the copy drifts slowly, the calculator travels faster and tilts,
        // landing perfectly flat at the viewport centre where the user interacts with it.
        const passage = { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1 };
        gsap.fromTo(copy, { y: 70 }, { y: -70, ease: 'none', scrollTrigger: passage });
        gsap
          .timeline({ defaults: { ease: 'none' }, scrollTrigger: passage })
          .fromTo(
            form,
            { y: 220, rotateX: 22, rotateY: rtl ? -14 : 14 },
            { y: 0, rotateX: 0, rotateY: 0 },
          )
          .to(form, { y: -120 });
      } else {
        gsap.from(form, {
          y: 100,
          rotateX: 25,
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: form, start: 'top bottom', end: 'top 60%', scrub: 1 },
        });
      }
    });
  }

  protected readonly bmi = computed(() => {
    const h = this.height() / 100;
    const w = this.weight();
    return h > 0.5 && w > 10 ? w / (h * h) : null;
  });

  protected readonly band = computed(() => {
    const value = this.bmi();
    return value === null ? null : BANDS.find((b) => value < b.max)!;
  });

  protected range(i: number): string {
    const lo = i === 0 ? null : BANDS[i - 1].max;
    const hi = BANDS[i].max;
    if (lo === null) return `< ${hi}`;
    if (hi === Infinity) return `${lo}+`;
    return `${lo} – ${hi}`;
  }

  protected num(event: Event): number {
    return Number((event.target as HTMLInputElement).value) || 0;
  }
}
