import { Component, HostListener, inject, OnInit, computed, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { FormsModule } from '@angular/forms';
import { MapState } from '../../../services/state/map-state/map-state';
import { TOPICS, getEffectiveOptions, getTopicLabel, getTopicLabelKey, getFilterLabelKey, getOptionLabelKey, getMetricOptionLabelKey, TopicKey } from '../../../core/ssot/topics';
import { FilterDescriptor, Option } from '../../../types/FilterTypes';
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
  private platformId = inject(PLATFORM_ID);
  filtersVisible = true;
  private isCompact = false;

  protected readonly getTopicLabelKey = getTopicLabelKey;
  protected readonly getFilterLabelKey = getFilterLabelKey;

  availableTopics = computed(() =>
    (Object.keys(TOPICS) as TopicKey[])
      .filter(key => key !== 'population')
      .map(key => ({ label: getTopicLabel(key), value: key }))
  );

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

  get activeTopicFilters(): FilterDescriptor<string | number>[] {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic) return [];
    const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
    const all = Object.values(filters).filter(f => f.key !== 'year');

    const metric = all.find(f => f.key === 'metric');
    const gender = all.find(f => f.key === 'gender');
    const rest = all.filter(f => f.key !== 'metric' && f.key !== 'gender');

    return [
      ...(gender ? [gender] : []),
      ...(metric ? [metric] : []),
      ...rest,
    ];
  }

  get currentFilter(): Record<string, any> {
    return this.mapState.getActiveFilter();
  }

  getOptionLabel(filterKey: string, value: string | number): string {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (filterKey === 'metric' && topic) {
      return getMetricOptionLabelKey(topic, value, this.currentFilter);
    }
    return getOptionLabelKey(filterKey, value);
  }

  getEffectiveOptions(filterKey: string): readonly Option<string | number>[] {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic) return [];
    const options = getEffectiveOptions(topic, filterKey, this.currentFilter);
    if (filterKey === 'metric') {
      const hasPerThousand = options.some(o => o.value === 'perThousand');
      if (hasPerThousand) return options.filter(o => o.value !== 'perHundredThousand');
    }
    return options;
  }

  setFilterValue(key: string, value: any): void {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic) return;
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

  isGenderFilter(filterKey: string): boolean {
    return filterKey === 'gender';
  }

  showTeenagePregnancyAgeGroupTooltip(filterKey: string): boolean {
    if (filterKey !== 'ageGroup') return false;
    const topic = this.mapState.mapState$().activeTopicKey;
    if (topic !== 'teenage-pregnancy') return false;
    return this.currentFilter['metric'] !== 'incidences';
  }

  isOnlyWomanMode(filterKey: string): boolean {
    const options = this.getEffectiveOptions(filterKey);
    const hasMale = options.some(opt => opt.value === 'male');
    const hasFemale = options.some(opt => opt.value === 'female');
    return hasFemale && !hasMale;
  }

  toSwitcherGender(genderValue: unknown): 'hombre' | 'mujer' {
    return genderValue === 'male' ? 'hombre' : 'mujer';
  }

  onGenderChange(filterKey: string, switcherGender: string): void {
    const genderValue = switcherGender === 'hombre' ? 'male' : 'female';
    this.setFilterValue(filterKey, genderValue);
  }

  onTopicChange(topic: TopicKey): void {
    this.mapState.setActiveTopicKey(topic);
    this.ensureFemaleDefaultForActiveTopic();
  }

  private ensureFemaleDefaultForActiveTopic(): void {
    const topic = this.mapState.mapState$().activeTopicKey;
    if (!topic) return;
    const filters = TOPICS[topic].filters as Record<string, FilterDescriptor<string | number>>;
    if (!filters['gender']) {
      return;
    }

    const currentGender = this.mapState.getActiveFilter()['gender'];
    if (currentGender !== 'female') {
      this.mapState.updateFilterValue(topic, 'gender', 'female');
    }
  }

  toggleFilters(): void {
    this.filtersVisible = !this.filtersVisible;
  }
}
