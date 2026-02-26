import { Component, HostListener, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { FormsModule } from '@angular/forms';
import { MapState } from '../../../services/state/map-state/map-state';
import { TOPICS, getEffectiveOptions, getTopicLabel, TopicKey } from '../../../core/ssot/topics';
import { FilterDescriptor, Option } from '../../../types/FilterTypes';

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

  availableTopics = computed(() =>
    (Object.keys(TOPICS) as TopicKey[])
      .map(key => ({ label: getTopicLabel(key), value: key }))
  );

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
    const all = Object.values(filters).filter(f => f.key !== 'year');
    return [...all.filter(f => f.key === 'metric'), ...all.filter(f => f.key !== 'metric')];
  }

  get yearOptions(): readonly Option<string | number>[] {
    const topic = this.mapState.mapState$().activeTopicKey;
    const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
    return filters['year']?.options ?? [];
  }

  get currentFilter(): Record<string, any> {
    return this.mapState.getActiveFilter();
  }

  getEffectiveOptions(filterKey: string): readonly Option<string | number>[] {
    const topic = this.mapState.mapState$().activeTopicKey;
    return getEffectiveOptions(topic, filterKey, this.currentFilter);
  }

  setFilterValue(key: string, value: any): void {
    const topic = this.mapState.mapState$().activeTopicKey;
    this.mapState.updateFilterValue(topic, key, value);

    if (key === 'metric') {
      const updatedFilter = this.mapState.getActiveFilter();
      const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
      for (const [fKey, descriptor] of Object.entries(filters)) {
        if (!descriptor.optionFilter) continue;
        const effective = getEffectiveOptions(topic, fKey, updatedFilter);
        const currentVal = updatedFilter[fKey];
        if (!effective.some(opt => opt.value === currentVal)) {
          this.mapState.updateFilterValue(topic, fKey, effective[0].value);
        }
      }
    }
  }

  toggleFilters(): void {
    this.filtersVisible = !this.filtersVisible;
  }
}
