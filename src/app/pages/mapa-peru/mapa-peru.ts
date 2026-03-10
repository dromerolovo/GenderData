import { Component } from '@angular/core';
import { MapComponent } from '../../components/map/map';
import { MapFilters } from '../../components/map/map-filters/map-filters';
import { ContextDataInsight } from "../../components/context-data/context-data-insight/context-data-insight";

@Component({
  selector: 'app-mapa-peru',
  imports: [MapComponent, MapFilters, ContextDataInsight],
  templateUrl: './mapa-peru.html',
  styleUrl: './mapa-peru.scss',
})
export class MapaPeru {}
