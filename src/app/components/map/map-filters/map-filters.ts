import { Component, HostListener, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { FormsModule } from '@angular/forms';
import { MapState } from '../../../services/state/map-state/map-state';
import { TOPICS } from '../../../core/ssot/topics';
import { FilterDescriptor } from '../../../types/FilterTypes';

@Component({
  selector: 'app-map-filters',
  imports: [CommonModule, NzCardModule, NzButtonModule, NzIconModule, NzRadioModule, FormsModule],
  templateUrl: './map-filters.html',
  styleUrl: './map-filters.scss',
})
export class MapFilters implements OnInit {
  private static readonly COLLAPSE_BREAKPOINT = 1400;
  public mapState = inject(MapState);
  filtersVisible = true;

  ngOnInit(): void {
    this.filtersVisible = window.innerWidth >= MapFilters.COLLAPSE_BREAKPOINT;
  }

  @HostListener('window:resize')
  onResize(): void {
    this.filtersVisible = window.innerWidth >= MapFilters.COLLAPSE_BREAKPOINT;
  }

  get activeTopicFilters(): FilterDescriptor<string | number>[] {
    const topic = this.mapState.mapState$().activeTopicKey;
    const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
    return Object.values(filters);
  }

  get currentFilter(): Record<string, any> {
    return this.mapState.getActiveFilter();
  }

  setFilterValue(key: string, value: any): void {
    const topic = this.mapState.mapState$().activeTopicKey;
    this.mapState.updateFilterValue(topic, key, value);
  }

  toggleFilters(): void {
    this.filtersVisible = !this.filtersVisible;
  }
}
