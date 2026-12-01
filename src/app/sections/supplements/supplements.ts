import { NgTemplateOutlet } from '@angular/common';
import { PricePipe } from '../../core/price.pipe';
import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import {
  CURRENCY_LABEL,
  SUPPLEMENTS,
  Supplement,
  SupplementCategory,
  whatsappLink,
} from '../../core/gym-data';
import { Icon } from '../../core/icon';
import { refreshScroll, revealHead, scrollFx } from '../../core/scroll-fx';

type Filter = 'الكل' | SupplementCategory;
type Sort = 'featured' | 'price-asc' | 'price-desc' | 'rating';

@Component({
  selector: 'app-supplements',
  imports: [Icon, PricePipe, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './supplements.html',
  styleUrl: './supplements.scss',
})
export class Supplements {
  protected readonly filters: Filter[] = ['الكل', 'بروتين', 'أداء', 'استشفاء', 'صحة', 'أدوات'];
  protected readonly filter = signal<Filter>('الكل');
  protected readonly sort = signal<Sort>('featured');
  protected readonly query = signal('');
  protected readonly stars = [1, 2, 3, 4, 5];

  /** The spotlight product, shown in the banner while browsing (hidden during a search). */
  protected readonly featured = computed(() => {
    const p = SUPPLEMENTS.find((s) => s.featured);
    const f = this.filter();
    return p && !this.query().trim() && (f === 'الكل' || f === p.category) ? p : null;
  });

  protected readonly products = computed(() => {
    const q = this.query().trim().toLowerCase();
    const f = this.filter();
    const spotlight = this.featured();
    const list = SUPPLEMENTS.filter(
      (p) =>
        p !== spotlight &&
        (f === 'الكل' || p.category === f) &&
        (!q || p.name.toLowerCase().includes(q) || p.flavor?.toLowerCase().includes(q)),
    );
    switch (this.sort()) {
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...list].sort((a, b) => b.price - a.price);
      case 'rating':
        return [...list].sort((a, b) => b.rating - a.rating);
      default:
        return list;
    }
  });

  constructor() {
    // Filtering/searching changes the grid height: re-measure triggers below the shop.
    effect(() => {
      this.products();
      refreshScroll();
    });

    scrollFx((fx, { q, rtl }) => {
      const { gsap } = fx;
      revealHead(fx, q('.section-head')[0], rtl);

      // Photos fill their frame, so they only zoom (a tilt would expose empty corners);
      // the drawn fallback container can drop in and spin.
      const entrance = (pic: Element | null, spin: number, drop: number) =>
        pic?.classList.contains('photo')
          ? { scale: 1.45 }
          : { scale: 1.5, yPercent: drop, rotate: rtl ? spin : -spin };

      gsap.from(q('.perks > div'), {
        y: 40,
        opacity: 0,
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: { trigger: q('.perks')[0], start: 'top 95%', end: 'top 70%', scrub: 1 },
      });

      // Spotlight banner: opens from the centre like a stage curtain, the product drops onto
      // its podium with a slow spin, and the copy rises in.
      const [spot] = q('.spotlight');
      if (spot) {
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: spot, start: 'top bottom', end: 'top 35%', scrub: 1 },
          })
          .fromTo(
            spot,
            { clipPath: 'inset(0% 50% 0% 50% round 28px)' },
            { clipPath: 'inset(0% 0% 0% 0% round 28px)', duration: 0.6 },
            0,
          )
          .from(spot.querySelector('.pic'), entrance(spot.querySelector('.pic'), 25, -60), 0.1)
          .from(spot.querySelector('.podium'), { scaleX: 0.2, opacity: 0 }, 0.2)
          .from(spot.querySelectorAll('.spot-copy > *'), { y: 40, opacity: 0, stagger: 0.06 }, 0.3);
      }

      gsap.from(q('.toolbar'), {
        y: 30,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: q('.toolbar')[0], start: 'top 95%', end: 'top 75%', scrub: 1 },
      });

      // Product cards: the stage opens like a rising curtain while the product settles from
      // an oversized, tilted close-up onto its podium; details follow.
      for (const card of q('.product')) {
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 55%', scrub: 1 },
          })
          .fromTo(
            card.querySelector('.stage'),
            { clipPath: 'inset(100% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)' },
            0,
          )
          .from(card.querySelector('.pic'), entrance(card.querySelector('.pic'), 16, 40), 0)
          .from(card.querySelectorAll('.body > *'), { y: 30, opacity: 0, stagger: 0.05 }, 0.25);
      }
    });
  }

  /** WhatsApp chat pre-filled with the product the visitor wants to order. */
  protected orderLink(p: Supplement): string {
    const flavor = p.flavor ? ` – ${p.flavor}` : '';
    return whatsappLink(
      `السلام عليكم، عايز أطلب: ${p.name} (${p.size}${flavor}) بسعر ${p.price} ${CURRENCY_LABEL}`,
    );
  }

  protected count(f: Filter): number {
    return f === 'الكل' ? SUPPLEMENTS.length : SUPPLEMENTS.filter((p) => p.category === f).length;
  }

  protected discount(p: Supplement): number {
    return p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  }

  /** Dark or light label text depending on the label color's brightness. */
  protected labelText(hex: string): string {
    const n = parseInt(hex.slice(1), 16);
    const luminance = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
    return luminance > 140 ? '#111' : '#f4f1ea';
  }

  protected onSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value as Sort);
  }

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}
