import { Component, inject } from '@angular/core';
import { MapComponent } from '../../components/map/map';
import { MapFilters } from '../../components/map/map-filters/map-filters';
import { ContextDataArea } from '../../components/context-data/context-data-area/context-data-area';
import { MapState } from '../../services/state/map-state/map-state';

@Component({
  selector: 'app-mapa-peru',
  imports: [MapComponent, MapFilters, ContextDataArea],
  templateUrl: './mapa-peru.html',
  styleUrl: './mapa-peru.scss',
})
export class MapaPeru {
  private mapState = inject(MapState);

  get hasActiveTopic(): boolean {
    return this.mapState.mapState$().activeTopicKey !== null;
  }
}
