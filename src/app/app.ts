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

  setTraficoFilter(filter: Record<string, any>) {
    this.mapState.setFilter('human-trafficking', filter);
    this.router.navigate(['/mapa-peru/trafico-personas']);
  }

  setEmbarazoFilter(filter: Record<string, any>) {
    this.mapState.setFilter('teenage-pregnancy', filter);
    this.router.navigate(['/mapa-peru/embarazo-adolescente']);
  }

  setViolacionFilter(filter: Record<string, any>) {
    this.mapState.setFilter('rape', filter);
    this.router.navigate(['/mapa-peru/violacion']);
  }

  setFeminicidioFilter(filter: Record<string, any>) {
    this.mapState.setFilter('feminicide', filter);
    this.router.navigate(['/mapa-peru/feminicidio']);
  }

  navigateToScatter() {
    this.router.navigate(['/comparacion']);
  }
}