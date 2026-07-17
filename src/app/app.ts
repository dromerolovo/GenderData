import { Component, HostListener, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { MapState } from './services/state/map-state/map-state';
import { PrimaryButton } from './components/common/primary-button/primary-button';
import { ScrollCue } from './services/ui/scroll-cue/scroll-cue';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, NzIconModule, NzLayoutModule, NzMenuModule, PrimaryButton],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  isCollapsed = false;
  isLandingRoute = signal(false);

  protected scrollCue = inject(ScrollCue);

  private mapState = inject(MapState);
  private router = inject(Router);

  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: NavigationEnd) => {
      this.isLandingRoute.set(e.urlAfterRedirects === '/home');
    });
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  }

  onUnete(): void {}

  navigateToMap() {
    this.mapState.setFilter('human-trafficking', { year: 2024, gender: 'female', metric: 'incidences', ageGroup: 'all' })
    this.router.navigate(['/mapa-peru']);
  }

}