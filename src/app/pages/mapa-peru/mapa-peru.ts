import { Component } from '@angular/core';
import { MapComponent } from '../../components/map/map';
import { MapFilters } from '../../components/map/map-filters/map-filters';

@Component({
  selector: 'app-mapa-peru',
  imports: [MapComponent, MapFilters],
  templateUrl: './mapa-peru.html',
  styleUrl: './mapa-peru.scss',
})
export class MapaPeru {}
