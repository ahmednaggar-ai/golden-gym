import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Bmi } from './sections/bmi/bmi';
import { Contact } from './sections/contact/contact';
import { Footer } from './sections/footer/footer';
import { Header } from './sections/header/header';
import { Hero } from './sections/hero/hero';
import { Pricing } from './sections/pricing/pricing';
import { Programs } from './sections/programs/programs';
import { Schedule } from './sections/schedule/schedule';
import { Supplements } from './sections/supplements/supplements';
import { Testimonials } from './sections/testimonials/testimonials';
import { Trainers } from './sections/trainers/trainers';

@Component({
  selector: 'app-root',
  imports: [
    Header,
    Hero,
    Programs,
    Schedule,
    Trainers,
    Pricing,
    Supplements,
    Bmi,
    Testimonials,
    Contact,
    Footer,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
})
export class App {}
