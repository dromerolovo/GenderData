import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { MapState } from './services/state/map-state/map-state';
import { PrimaryButton } from './components/common/primary-button/primary-button';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, NzIconModule, NzLayoutModule, NzMenuModule, PrimaryButton],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  isCollapsed = false;

  private mapState = inject(MapState);
  private router = inject(Router);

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