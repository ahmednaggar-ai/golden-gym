import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { PROGRAMS, whatsappLink } from '../../core/gym-data';
import { Icon } from '../../core/icon';
import { revealHead, scrollFx } from '../../core/scroll-fx';

interface BmiBand {
  min: number;
  max: number;
  label: string;
  color: string;
  advice: string;
  /** Index into PROGRAMS of the program we recommend for this band. */
  program: number;
}

const BANDS: BmiBand[] = [
  {
    min: 0,
    max: 18.5,
    label: 'نقص في الوزن',
    color: '#7fd4e8',
    advice: 'محتاج تبني كتلة عضلية بشكل صحي — تمارين مقاومة مع نظام أكل غني بالبروتين.',
    program: 2,
  },
  {
    min: 18.5,
    max: 25,
    label: 'وزن مثالي',
    color: '#3dd68c',
    advice: 'بداية ممتازة! ركّز على القوة والتكنيك عشان تطلع للمستوى اللي بعده.',
    program: 0,
  },
  {
    min: 25,
    max: 30,
    label: 'زيادة في الوزن',
    color: '#f2cf6b',
    advice: 'حصص عالية الشدة مع نظام غذائي من الكابتن هي أسرع طريق للنتيجة.',
    program: 1,
  },
  {
    min: 30,
    max: Infinity,
    label: 'سمنة',
    color: '#e5484d',
    advice: 'ابدأ بخطة آمنة ومتدرجة — كارديو منخفض الإجهاد ومتابعة أسبوعية مع الكابتن.',
    program: 3,
  },
];

/** Gauge scale (BMI values at the two ends of the half circle). */
const SCALE_MIN = 15;
const SCALE_MAX = 40;
const HEALTHY_MIN = 18.5;
const HEALTHY_MAX = 24.9;

/** Gauge geometry (SVG viewBox 0 0 240 136). */
const CX = 120;
const CY = 120;

@Component({
  selector: 'app-bmi',
  imports: [DecimalPipe, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bmi.html',
  styleUrl: './bmi.scss',
})
export class Bmi {
  protected readonly bands = BANDS;
  protected readonly limits = { height: [140, 210], weight: [40, 160] } as const;

  protected readonly height = signal(175);
  protected readonly weight = signal(80);

  protected readonly bmi = computed(() => {
    const h = this.height() / 100;
    return this.weight() / (h * h);
  });

  protected readonly band = computed(() => BANDS.find((b) => this.bmi() < b.max)!);

  protected readonly program = computed(() => PROGRAMS[this.band().program]);

  /** Healthy weight range (kg) for the current height. */
  protected readonly ideal = computed(() => {
    const h2 = (this.height() / 100) ** 2;
    return { min: Math.round(HEALTHY_MIN * h2), max: Math.round(HEALTHY_MAX * h2) };
  });

  /** kg to lose (positive) or gain (negative) to reach the healthy range; 0 when inside it. */
  protected readonly gap = computed(() => {
    const { min, max } = this.ideal();
    const w = this.weight();
    return w > max ? w - max : w < min ? w - min : 0;
  });

  /** Needle angle: -90° (left end of the scale) → +90° (right end). */
  protected readonly needle = computed(() => -90 + this.ratio(this.bmi()) * 180);

  /** Coloured arc segments, as stroke-dash values on a pathLength=100 half circle. */
  protected readonly arcs = BANDS.map((b) => {
    const start = this.ratio(Math.max(b.min, SCALE_MIN)) * 100;
    const end = this.ratio(Math.min(b.max, SCALE_MAX)) * 100;
    return { color: b.color, dash: `${end - start - 0.8} 200`, offset: -start };
  });

  /** Boundary labels placed just inside the arc. */
  protected readonly ticks = [18.5, 25, 30].map((v) => {
    const a = Math.PI - this.ratio(v) * Math.PI;
    return { label: v, x: CX + 74 * Math.cos(a), y: CY - 74 * Math.sin(a) };
  });

  protected readonly assessLink = computed(() =>
    whatsappLink(
      `السلام عليكم، عايز أحجز تقييم مجاني. طولي ${this.height()} سم ووزني ${this.weight()} كجم ` +
        `(مؤشر كتلة الجسم ${this.bmi().toFixed(1)}).`,
    ),
  );

  constructor() {
    scrollFx((fx, { q, isDesktop, rtl }) => {
      const { gsap } = fx;
      const [card] = q('.meter');
      revealHead(fx, q('.copy')[0], rtl);

      gsap.from(q('.control'), {
        y: 40,
        opacity: 0,
        stagger: 0.12,
        ease: 'none',
        scrollTrigger: { trigger: q('.controls')[0], start: 'top 92%', end: 'top 60%', scrub: 1 },
      });

      // The meter card tilts up out of depth, its coloured bands light up one after another,
      // then the readouts rise in underneath.
      gsap.set(q('.layout'), { perspective: 1400 });
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: card,
            start: 'top bottom',
            end: isDesktop ? 'top 30%' : 'top 55%',
            scrub: 1,
          },
        })
        .from(card, { y: 160, rotateX: 28, opacity: 0, transformOrigin: '50% 100%', duration: 0.5 }, 0)
        .from(q('.arc'), { opacity: 0, scale: 0.85, transformOrigin: '50% 88%', stagger: 0.08, duration: 0.3 }, 0.2)
        .from(q('.readout > *, .stat'), { y: 30, opacity: 0, stagger: 0.05, duration: 0.3 }, 0.4)
        .from(q('.advice'), { y: 30, opacity: 0, duration: 0.3 }, 0.6);
    });
  }

  protected setFrom(which: 'height' | 'weight', event: Event): void {
    this[which].set(Number((event.target as HTMLInputElement).value));
  }

  protected step(which: 'height' | 'weight', delta: number): void {
    const [lo, hi] = this.limits[which];
    this[which].update((v) => Math.min(hi, Math.max(lo, v + delta)));
  }

  /** Slider fill percentage for the custom track. */
  protected fill(which: 'height' | 'weight'): number {
    const [lo, hi] = this.limits[which];
    return ((this[which]() - lo) / (hi - lo)) * 100;
  }

  private ratio(value: number): number {
    return Math.min(1, Math.max(0, (value - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)));
  }
}
