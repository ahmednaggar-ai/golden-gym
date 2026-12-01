import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { GYM } from '../../core/gym-data';
import { Icon } from '../../core/icon';

@Component({
  selector: 'app-footer',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    footer {
      background: #070708;
      border-top: 1px solid var(--border);
      padding: 72px 0 28px;
    }
    .grid {
      display: grid;
      grid-template-columns: 1.6fr 1fr 1fr 1.4fr;
      gap: 40px;
    }
    .logo {
      font-family: var(--font-display);
      font-size: 2rem;
    }
    p {
      color: var(--muted);
      font-size: 0.9rem;
      margin: 12px 0 20px;
    }
    h4 {
      font-size: 1.3rem;
      margin-bottom: 14px;
    }
    ul {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 10px;
    }
    ul a {
      color: var(--muted);
      font-size: 0.9rem;
    }
    ul a:hover,
    .social a:hover {
      color: var(--gold);
    }
    .social {
      display: flex;
      gap: 12px;
      --icon-size: 20px;
    }
    .social a {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 1px solid var(--border);
      display: grid;
      place-items: center;
      color: var(--muted);
    }
    form {
      display: flex;
      gap: 8px;
    }
    input {
      flex: 1;
      min-width: 0;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 10px 16px;
    }
    form .btn {
      padding: 10px 18px;
    }
    .ok {
      color: var(--success);
    }
    .bottom {
      margin-top: 56px;
      padding-top: 24px;
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      color: var(--muted);
      font-size: 0.85rem;
    }
    @media (max-width: 860px) {
      .grid {
        grid-template-columns: 1fr 1fr;
      }
    }
    /* Mobile: brand and newsletter full width, the two link lists side by side */
    @media (max-width: 520px) {
      footer {
        padding: 56px 0 24px;
      }
      .grid {
        gap: 28px 20px;
      }
      .grid > div:first-child,
      .grid > div:last-child {
        grid-column: 1 / -1;
      }
      .bottom {
        margin-top: 36px;
        flex-direction: column;
        align-items: center;
        text-align: center;
      }
    }
  `,
  template: `
    <footer>
      <div class="container">
        <div class="grid">
          <div>
            <div class="logo">جولدن <span class="text-gold">جيم</span></div>
            <p>{{ gym.branch }}. تدريب احترافي، كباتن خبرة ومكملات أصلية. اتمرّن بجد ولمّع زي الدهب.</p>
            <div class="social">
              <a [href]="gym.facebook" target="_blank" rel="noopener" aria-label="فيسبوك"><app-icon name="facebook" /></a>
            </div>
          </div>
          <div>
            <h4>استكشف</h4>
            <ul>
              <li><a href="#programs">البرامج</a></li>
              <li><a href="#schedule">جدول الحصص</a></li>
              <li><a href="#trainers">المدربين</a></li>
              <li><a href="#pricing">الاشتراكات</a></li>
            </ul>
          </div>
          <div>
            <h4>المتجر</h4>
            <ul>
              <li><a href="#shop">بروتين</a></li>
              <li><a href="#shop">بري وركاوت</a></li>
              <li><a href="#shop">استشفاء</a></li>
              <li><a href="#shop">مستلزمات</a></li>
            </ul>
          </div>
          <div>
            <h4>النشرة البريدية</h4>
            <p>تمارين ونصايح تغذية وعروض مكملات حصرية للمشتركين.</p>
            @if (subscribed()) {
              <p class="ok">تم الاشتراك — أهلًا بيك في الفريق!</p>
            } @else {
              <form (submit)="subscribe($event)">
                <label class="sr-only" for="nl-email">البريد الإلكتروني</label>
                <input id="nl-email" type="email" dir="ltr" required placeholder="you@email.com" />
                <button type="submit" class="btn btn--gold">اشترك</button>
              </form>
            }
          </div>
        </div>
        <div class="bottom">
          <span>© {{ year }} جولدن جيم. جميع الحقوق محفوظة.</span>
          <span>الخصوصية · الشروط</span>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly gym = GYM;
  protected readonly year = new Date().getFullYear();
  protected readonly subscribed = signal(false);

  protected subscribe(event: Event): void {
    event.preventDefault();
    if ((event.target as HTMLFormElement).checkValidity()) {
      this.subscribed.set(true);
    }
  }
}
