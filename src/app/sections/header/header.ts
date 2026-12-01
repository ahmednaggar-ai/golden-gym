import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CONTACT, GYM, whatsappLink } from '../../core/gym-data';
import { Icon } from '../../core/icon';
import { scrollFx } from '../../core/scroll-fx';

interface NavLink {
  id: string;
  label: string;
}

@Component({
  selector: 'app-header',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.html',
  styleUrl: './header.scss',
  host: {
    '[class.scrolled]': 'scrolled()',
    '[class.tucked]': 'tucked()',
    '[class.menu-open]': 'menuOpen()',
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class Header {
  protected readonly gym = GYM;
  protected readonly phone = CONTACT.phone;
  protected readonly whatsapp = whatsappLink();

  protected readonly links: NavLink[] = [
    { id: 'programs', label: 'البرامج' },
    { id: 'schedule', label: 'المواعيد' },
    { id: 'trainers', label: 'المدربين' },
    { id: 'pricing', label: 'الاشتراكات' },
    { id: 'shop', label: 'المكملات' },
    { id: 'contact', label: 'تواصل معنا' },
  ];

  protected readonly menuOpen = signal(false);
  /** Past the top of the page: the bar condenses into a floating glass pill. */
  protected readonly scrolled = signal(false);
  /** Scrolling down past the hero: the bar slides away; any upward scroll brings it back. */
  protected readonly tucked = signal(false);
  /** Id of the section currently in the middle of the viewport. */
  protected readonly active = signal<string | null>(null);

  constructor() {
    const document = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);

    // Lock page scroll behind the full-screen mobile menu.
    effect(() => {
      document.body.style.overflow = this.menuOpen() ? 'hidden' : '';
    });

    // Browser-only listeners, attached manually so scrolling doesn't run change detection
    // unless one of the signals actually changes.
    afterNextRender(() => {
      let lastY = window.scrollY;
      const onScroll = () => {
        const y = window.scrollY;
        this.scrolled.set(y > 24);
        if (Math.abs(y - lastY) > 6) {
          this.tucked.set(y > lastY && y > window.innerHeight * 0.8 && !this.menuOpen());
          lastY = y;
        }
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });

      // Scroll-spy: the section crossing the viewport's middle band is "active".
      const spy = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) this.active.set(entry.target.id);
          }
        },
        { rootMargin: '-45% 0px -50% 0px' },
      );
      for (const { id } of this.links) {
        const section = document.getElementById(id);
        if (section) spy.observe(section);
      }
      const top = document.getElementById('top');
      if (top) spy.observe(top);

      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        spy.disconnect();
      });
    });

    scrollFx(({ gsap }, { q }) => {
      gsap.fromTo(
        q('.progress'),
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } },
      );
    });
  }

  protected go(id: string): void {
    this.active.set(id);
    this.closeMenu();
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
