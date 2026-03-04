import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import {MapState} from './services/state/map-state/map-state';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, NzIconModule, NzLayoutModule, NzMenuModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  isCollapsed = false;

  private mapState = inject(MapState);
  private router = inject(Router);

  navigateToMap() {
    this.mapState.setFilter('human-trafficking', { year: 2024, gender: 'female', metric: 'incidences', ageGroup: 'all' })
    this.router.navigate(['/mapa-peru']);
  }

  navigateToScatter() {
    this.router.navigate(['/comparacion']);
  }

  navigateToDepartmentDetail() {
    this.router.navigate(['/departamento-detalle']);
  }
}