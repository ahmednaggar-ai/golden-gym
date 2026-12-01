import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CONTACT, DAYS, GYM, PLANS, PROGRAMS, whatsappLink } from '../../core/gym-data';
import { Icon } from '../../core/icon';
import { revealHead, scrollFx, splitWords } from '../../core/scroll-fx';

/** Egyptian mobile number: 01x followed by 8 digits. */
const EG_MOBILE = /^01[0125]\d{8}$/;

@Component({
  selector: 'app-contact',
  imports: [Icon, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  protected readonly info = CONTACT;
  protected readonly gym = GYM;
  protected readonly plans = PLANS;
  protected readonly sent = signal(false);

  // Free trial session booking (banner): program + day → pre-filled WhatsApp request.
  protected readonly programs = PROGRAMS;
  protected readonly days = DAYS;
  protected readonly freeProgram = signal(PROGRAMS[0].title);
  protected readonly freeDay = signal<string>(DAYS[0]);
  protected readonly freeSessionLink = computed(() =>
    whatsappLink(
      `السلام عليكم، عايز أحجز حصة تجربة مجانية في برنامج ${this.freeProgram()} يوم ${this.freeDay()}.`,
    ),
  );

  constructor() {
    scrollFx((fx, { q, isDesktop, rtl }) => {
      const { gsap } = fx;
      const [cta] = q('.cta');
      const [info] = q('.info');
      const [form] = q('#join-form');

      // Gold banner opens as an expanding circular aperture; its headline rises word by word.
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: cta, start: 'top bottom', end: 'center 55%', scrub: 1 },
        })
        .fromTo(
          cta,
          { clipPath: 'circle(6% at 50% 50%)', scale: 0.85 },
          { clipPath: 'circle(120% at 50% 50%)', scale: 1 },
          0,
        )
        .from(splitWords(fx, cta.querySelector('h2')!), { yPercent: 115, opacity: 0, stagger: 0.08 }, 0.3)
        .from(cta.querySelector('p'), { y: 24, opacity: 0 }, 0.5)
        .from(cta.querySelectorAll('.booker > select, .booker > a'), { y: 30, opacity: 0, stagger: 0.06 }, 0.55);

      revealHead(fx, info, rtl);
      gsap.from(q('.info li, .hours > div'), {
        x: rtl ? 50 : -50,
        opacity: 0,
        stagger: 0.06,
        ease: 'none',
        scrollTrigger: { trigger: q('.info ul')[0], start: 'top 92%', end: 'top 45%', scrub: 1 },
      });

      gsap.set(q('.wrap'), { perspective: 1400 });
      gsap.from(form, {
        y: isDesktop ? 180 : 100,
        rotateX: 20,
        rotateY: isDesktop ? (rtl ? 12 : -12) : 0,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: form, start: 'top bottom', end: 'top 45%', scrub: 1 },
      });
    });
  }

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(EG_MOBILE)]],
    email: ['', [Validators.email]],
    interest: ['حصة تجربة مجانية'],
    message: [''],
  });

  protected pick(event: Event): string {
    return (event.target as HTMLSelectElement).value;
  }

  protected invalid(control: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[control];
    return c.invalid && (c.touched || c.dirty);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    // Demo only: send this.form.getRawValue() to your backend / email service.
    this.sent.set(true);
    this.form.reset();
  }
}
