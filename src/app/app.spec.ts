import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { SUPPLEMENTS, TRAINERS, whatsappLink } from './core/gym-data';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the hero headline and supplements store', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('مفيش أعذار');
    // The featured product sits in the spotlight banner; the rest fill the grid.
    expect(el.querySelectorAll('#shop .spotlight').length).toBe(1);
    expect(el.querySelectorAll('#shop .product').length).toBe(SUPPLEMENTS.length - 1);
  });

  it('gives every product a WhatsApp order link and has no cart', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const orders = el.querySelectorAll<HTMLAnchorElement>('#shop .spotlight a.btn, #shop a.order');
    expect(orders.length).toBe(SUPPLEMENTS.length);
    orders.forEach((a) => expect(a.href).toContain('https://wa.me/'));
    expect(el.textContent).not.toContain('السلة');
  });

  it('hides the spotlight while searching so the result list is complete', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const search = el.querySelector<HTMLInputElement>('#shop-search')!;
    search.value = 'واي';
    search.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(el.querySelector('#shop .spotlight')).toBeNull();
    expect(el.querySelector('#shop .product h3')?.textContent).toContain('واي بروتين');
  });

  it('renders the navigation links', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const links = (fixture.nativeElement as HTMLElement).querySelectorAll('.nav a');
    expect(links.length).toBeGreaterThan(0);
  });
});

describe('Programs', () => {
  it('opens the first panel by default and switches on click', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const panels = el.querySelectorAll<HTMLElement>('#programs .panel');
    expect(panels.length).toBe(6);
    expect(panels[0].classList).toContain('active');

    panels[3].click();
    await fixture.whenStable();
    expect(panels[3].classList).toContain('active');
    expect(panels[0].classList).not.toContain('active');
    expect(panels[3].querySelector<HTMLAnchorElement>('a.btn')?.href).toContain('https://wa.me/');
  });
});

describe('Trainers', () => {
  it('renders a card per coach with a booking link and the combined experience', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const cards = el.querySelectorAll('#trainers .coach');
    expect(cards.length).toBe(TRAINERS.length);
    expect(cards[0].querySelector<HTMLAnchorElement>('a.book')?.href).toContain('https://wa.me/');
    const total = TRAINERS.reduce((s, t) => s + t.years, 0);
    expect(el.querySelector('#trainers .facts')?.textContent).toContain(`+${total}`);
  });
});

describe('BMI calculator', () => {
  it('computes BMI, band, ideal range and the kg gap, and updates on input', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const meter = () => el.querySelector('#bmi .meter')!.textContent!;

    // Defaults: 175 cm / 80 kg → 26.1, overweight, ideal 57–76 kg, 4 kg above.
    expect(el.querySelector('#bmi .bmi')?.textContent).toContain('26.1');
    expect(meter()).toContain('زيادة في الوزن');
    expect(meter()).toContain('57–76');
    expect(el.querySelectorAll('#bmi .stat strong')[1].textContent).toContain('4');

    // Step the weight down by 5 kg → 75 kg is inside the healthy range.
    const minus = el.querySelectorAll<HTMLButtonElement>('#bmi .stepper')[2];
    for (let i = 0; i < 5; i++) minus.click();
    await fixture.whenStable();
    expect(meter()).toContain('وزن مثالي');
    expect(meter()).toContain('في النطاق المثالي');
    expect(el.querySelector<HTMLAnchorElement>('#bmi .advice a.btn')?.href).toContain('https://wa.me/');
  });
});

describe('Free session booking', () => {
  it('books a free session (not a week) for the chosen program and day via WhatsApp', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).not.toContain('أسبوع تجربة');

    const day = el.querySelector<HTMLSelectElement>('#free-day')!;
    day.value = 'الخميس';
    day.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    const href = decodeURIComponent(el.querySelector<HTMLAnchorElement>('#free-session a.btn')!.href);
    expect(href).toContain('https://wa.me/');
    expect(href).toContain('حصة تجربة مجانية');
    expect(href).toContain('يوم الخميس');
  });
});

describe('whatsappLink', () => {
  it('encodes the pre-filled message', () => {
    expect(whatsappLink('أهلاً و مرحبًا')).toMatch(/^https:\/\/wa\.me\/\d+\?text=%D8/);
    expect(whatsappLink()).not.toContain('?text=');
  });
});
