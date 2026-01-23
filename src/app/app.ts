import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { HumanTraffickingFilter, MapState, TeenagePregnancyFilter } from './services/state/map-state/map-state';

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

  setTraficoFilter(filter: HumanTraffickingFilter) {
    this.mapState.setActiveDataTopic('human-trafficking');
    this.mapState.setHumanTraffickingFilter(filter);
    this.router.navigate(['/mapa-peru/trafico-personas']);
  }

  setEmbarazoFilter(filter: TeenagePregnancyFilter) {
    this.mapState.setActiveDataTopic('teenage-pregnancy');
    this.mapState.setTeenagePregnancyFilter(filter);
    this.router.navigate(['/mapa-peru/embarazo-adolescente']);
  }
}
