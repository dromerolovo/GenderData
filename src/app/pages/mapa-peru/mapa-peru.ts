import { Component } from '@angular/core';
import { MapComponent } from '../../components/map/map';
import { MapFilters } from '../../components/map/map-filters/map-filters';
import { ContextDataArea } from '../../components/context-data/context-data-area/context-data-area';

@Component({
  selector: 'app-mapa-peru',
  imports: [MapComponent, MapFilters, ContextDataArea],
  templateUrl: './mapa-peru.html',
  styleUrl: './mapa-peru.scss',
})
export class MapaPeru {}
