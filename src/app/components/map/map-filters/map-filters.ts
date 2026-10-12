import { Component, HostListener, inject, OnInit, computed, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { FormsModule } from '@angular/forms';
import { MapState } from '../../../services/state/map-state/map-state';
import { TOPICS, INDICATOR_TOPIC_KEYS, getTopicLabelKey, getFilterLabelKey, getOptionLabelKey, getMetricOptionLabelKey, topicHasFilter, TopicKey, FilterKey, Filter } from '../../../core/ssot/topics';
import { FilterOptions } from '../../../services/state/filter-options/filter-options';
import { GenderSwitcher } from '../../common/gender-switcher/gender-switcher';
import { InformationTooltip } from '../../common/information-tooltip/information-tooltip';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-map-filters',
  imports: [CommonModule, NzCardModule, NzButtonModule, NzIconModule, NzRadioModule, NzSelectModule, FormsModule, GenderSwitcher, InformationTooltip, TranslocoPipe],
  templateUrl: './map-filters.html',
  styleUrl: './map-filters.scss',
})
export class MapFilters implements OnInit {
  private static readonly COLLAPSE_BREAKPOINT = 1250;
  public mapState = inject(MapState);
  private filterOptions = inject(FilterOptions);
  private platformId = inject(PLATFORM_ID);
  filtersVisible = true;
  private isCompact = false;

  protected readonly getTopicLabelKey = getTopicLabelKey;
  protected readonly getFilterLabelKey = getFilterLabelKey;

  availableTopics = computed(() => INDICATOR_TOPIC_KEYS.map(key => ({ value: key })));

  ngOnInit(): void {
    this.syncCompactMode();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.syncCompactMode();
  }

  private syncCompactMode(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const isCompact = window.innerWidth < MapFilters.COLLAPSE_BREAKPOINT;
    if (isCompact !== this.isCompact) {
      this.isCompact = isCompact;
      this.filtersVisible = !isCompact;
    }
  }

  /** The active topic's filters below the year: gender first, then metric, then the rest. */
  get activeTopicFilters(): FilterKey[] {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic || !this.mapState.isReady()) return [];
    const levels = TOPICS[topic].levels;
    const order: FilterKey[] = ['gender', 'metric'];
    return [
      ...order.filter(key => levels.includes(key)),
      ...levels.filter(key => !order.includes(key)),
    ];
  }

  get currentFilter(): Filter {
    return this.mapState.getActiveFilter();
  }

  currentValue(key: FilterKey): string | null {
    return this.currentFilter[key];
  }

  getOptionLabel(filterKey: FilterKey, value: string): string {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (filterKey === 'metric' && topic) {
      return getMetricOptionLabelKey(topic, value, this.currentFilter);
    }
    return getOptionLabelKey(filterKey, value);
  }

  getEffectiveOptions(filterKey: FilterKey): string[] {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic) return [];
    const options = this.filterOptions.getOptions(topic, filterKey, this.currentFilter);
    if (filterKey === 'metric' && options.includes('perThousand')) {
      return options.filter(option => option !== 'perHundredThousand');
    }
    return options;
  }

  setFilterValue(key: FilterKey, value: string): void {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic) return;
    this.mapState.updateFilterValue(topic, key, value);
  }

  isGenderFilter(filterKey: FilterKey): boolean {
    return filterKey === 'gender';
  }

  showTeenagePregnancyAgeGroupTooltip(filterKey: FilterKey): boolean {
    if (filterKey !== 'ageGroup') return false;
    const topic = this.mapState.mapState$().activeTopicKey;
    if (topic !== 'teenage-pregnancy') return false;
    return this.currentFilter.metric !== 'incidences';
  }

  isOnlyWomanMode(filterKey: FilterKey): boolean {
    const options = this.getEffectiveOptions(filterKey);
    const hasMale = options.includes('male');
    const hasFemale = options.includes('female');
    return hasFemale && !hasMale;
  }

  toSwitcherGender(genderValue: unknown): 'hombre' | 'mujer' {
    return genderValue === 'male' ? 'hombre' : 'mujer';
  }

  onGenderChange(filterKey: FilterKey, switcherGender: string): void {
    const genderValue = switcherGender === 'hombre' ? 'male' : 'female';
    this.setFilterValue(filterKey, genderValue);
  }

  onTopicChange(topic: TopicKey): void {
    this.mapState.setActiveTopicKey(topic);
    this.ensureFemaleDefaultForActiveTopic();
  }

  private ensureFemaleDefaultForActiveTopic(): void {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic || !this.mapState.isReady() || !topicHasFilter(topic, 'gender')) {
      return;
    }

    const currentGender = this.mapState.getActiveFilter().gender;
    if (currentGender !== 'female') {
      this.mapState.updateFilterValue(topic, 'gender', 'female');
    }
  }

  toggleFilters(): void {
    this.filtersVisible = !this.filtersVisible;
  }
}
