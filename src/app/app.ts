import { Component, HostListener, inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { MapState } from './services/state/map-state/map-state';
import { PrimaryButton } from './components/common/primary-button/primary-button';
import { ScrollCue } from './services/ui/scroll-cue/scroll-cue';
import { SmoothScroll } from './services/ui/smooth-scroll/smooth-scroll';
import { MobileNotice } from './components/common/mobile-notice/mobile-notice';
import { filter } from 'rxjs/operators';
import { PLATFORM_ID } from '@angular/core';
import { TranslocoService, TranslocoPipe } from '@jsverse/transloco';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const LANG_STORAGE_KEY = 'app-lang';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, NzIconModule, NzLayoutModule, NzMenuModule, PrimaryButton, MobileNotice, TranslocoPipe],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  isCollapsed = false;
  isFullBleedRoute = signal(false);
  isHomeActive = signal(false);

  private static readonly FULL_BLEED_ROUTES = ['/', '/home', '/metodologia', '/quienes-somos', '/desigualdad-genero'];
  private static readonly HOME_ROUTES = ['/', '/home'];

  protected scrollCue = inject(ScrollCue);
  protected transloco = inject(TranslocoService);

  private mapState = inject(MapState);
  private smoothScroll = inject(SmoothScroll);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: NavigationEnd) => {
      this.isFullBleedRoute.set(App.FULL_BLEED_ROUTES.includes(e.urlAfterRedirects));
      this.isHomeActive.set(App.HOME_ROUTES.includes(e.urlAfterRedirects));

      if (isPlatformBrowser(this.platformId)) {
        const scroller = document.querySelector<HTMLElement>('nz-content');
        const content = scroller?.querySelector<HTMLElement>('.inner-content');
        this.smoothScroll.scrollToTop(scroller);
        // Only the full-bleed routes scroll nz-content; the others manage their own scrolling.
        if (scroller && content && this.isFullBleedRoute()) {
          this.smoothScroll.enable(scroller, content);
        } else {
          this.smoothScroll.disable();
        }
        setTimeout(() => ScrollTrigger.refresh());
      }
    });

    if (isPlatformBrowser(this.platformId)) {
      const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      if (savedLang && this.transloco.getAvailableLangs().some((l) => (typeof l === 'string' ? l : l.id) === savedLang)) {
        this.transloco.setActiveLang(savedLang);
      }
    }
  }

  setLanguage(lang: string): void {
    this.transloco.setActiveLang(lang);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    }
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  }

  async onUnete(): Promise<void> {
    if (!this.isHomeActive()) {
      await this.router.navigate(['/']);
    }
    // Wait a tick so the landing has rendered and smooth scroll is re-enabled after navigation.
    setTimeout(() => {
      const section = document.getElementById('unete');
      if (section) this.smoothScroll.scrollToElement(section);
    });
  }

  navigateToMap() {
    this.mapState.resetFilter('human-trafficking');
    this.router.navigate(['/mapa-peru']);
  }

}