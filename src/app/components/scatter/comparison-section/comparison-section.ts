import { Component, HostListener, inject, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { ScatterState } from '../../../services/state/scatter-state/scatter-state';
import { TOPICS, INDICATOR_TOPIC_KEYS, getTopicLabelKey, getFilterLabelKey, getOptionLabelKey, getAgeGroupOptionLabelKey, isRateMetric, TopicKey, FilterKey, Filter } from '../../../core/ssot/topics';
import { FilterOptions } from '../../../services/state/filter-options/filter-options';
import { GenderSwitcher } from '../../common/gender-switcher/gender-switcher';
import { InformationTooltip } from '../../common/information-tooltip/information-tooltip';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-comparison-section',
  imports: [CommonModule, FormsModule, NzIconModule, NzSelectModule, GenderSwitcher, InformationTooltip, TranslocoPipe],
  templateUrl: './comparison-section.html',
  styleUrl: './comparison-section.scss',
})
export class ComparisonSection {
  protected readonly getTopicLabelKey = getTopicLabelKey;
  protected readonly getFilterLabelKey = getFilterLabelKey;
  protected readonly getOptionLabelKey = getOptionLabelKey;
  protected readonly getAgeGroupOptionLabelKey = getAgeGroupOptionLabelKey;
  sectionVisible = true;
  sectionVisibleChange = output<boolean>();
  cardACollapsed = false;
  cardBCollapsed = false;
  topicAOpen = false;
  topicBOpen = false;
  filterSelectOpenA: Record<string, boolean> = {};
  filterSelectOpenB: Record<string, boolean> = {};
  private scatterState = inject(ScatterState);
  private filterOptions = inject(FilterOptions);
  private selectedYear = signal<number>(this.scatterState.comparison().varA.filters.year);
  selectedTopicA = signal<TopicKey | "">("");
  selectedTopicB = signal<TopicKey | "">("");

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.closeAllDropdowns();
  }

  @HostListener('document:wheel', ['$event'])
  onDocumentWheel(event: Event): void {
    if (this.isEventInsideDropdown(event)) {
      return;
    }
    this.closeAllDropdowns();
  }

  @HostListener('document:touchmove', ['$event'])
  onDocumentTouchMove(event: Event): void {
    if (this.isEventInsideDropdown(event)) {
      return;
    }
    this.closeAllDropdowns();
  }

  private isEventInsideDropdown(event: Event): boolean {
    const target = event.target;
    if (!(target instanceof Element)) {
      return false;
    }
    return !!target.closest('.ant-select-dropdown');
  }

  toggleSection(): void {
    this.sectionVisible = !this.sectionVisible;
    this.sectionVisibleChange.emit(this.sectionVisible);
  }

  constructor() {
    const defaults = this.scatterState.comparison();
    this.selectedTopicA.set(defaults.varA.topic);
    this.selectedTopicB.set(defaults.varB.topic);
    this.filtersA = this.initFilters(defaults.varA.topic);
    this.filtersB = this.initFilters(defaults.varB.topic);
    this.syncScatterState();
  }

  availableTopics = computed(() => {
    const year = this.selectedYear();
    return INDICATOR_TOPIC_KEYS
      .filter(key => this.filterOptions.topicHasYear(key, year))
      .map(key => ({ value: key }));
  });

  /** Null while no topic is selected. */
  filtersA: Filter | null = null;
  filtersB: Filter | null = null;

  /** Filters shown for a topic. The metric isn't shown: the comparison always uses the rate. */
  filterKeysFor(topic: TopicKey | ''): FilterKey[] {
    if (!topic) return [];
    return TOPICS[topic].levels.filter(key => key !== 'metric');
  }

  private initFilters(topic: TopicKey | ''): Filter | null {
    if (!topic) return null;
    let filter = this.filterOptions.normalize(topic, {
      year: this.selectedYear(),
      gender: null,
      metric: null,
      ageGroup: null,
    });
    const rateMetric = this.filterOptions.getOptions(topic, 'metric', filter).find(isRateMetric);
    if (rateMetric) {
      filter = this.filterOptions.normalize(topic, { ...filter, metric: rateMetric });
    }
    return filter;
  }

  filterValue(variable: 'A' | 'B', key: FilterKey): string | null {
    const filters = variable === 'A' ? this.filtersA : this.filtersB;
    return filters === null ? null : filters[key];
  }

  onTopicAChange(dataTopic: TopicKey | '') {
    this.selectedTopicA.set(dataTopic);
    this.filtersA = this.initFilters(dataTopic);
    this.topicAOpen = false;
    this.filterSelectOpenA = {};
    this.syncScatterState();
  }

  onTopicBChange(dataTopic: TopicKey | '') {
    this.selectedTopicB.set(dataTopic);
    this.filtersB = this.initFilters(dataTopic);
    this.topicBOpen = false;
    this.filterSelectOpenB = {};
    this.syncScatterState();
  }

  isFilterOpen(variable: 'A' | 'B', filterKey: string): boolean {
    const map = variable === 'A' ? this.filterSelectOpenA : this.filterSelectOpenB;
    return !!map[filterKey];
  }

  onFilterOpenChange(variable: 'A' | 'B', filterKey: string, isOpen: boolean): void {
    if (variable === 'A') {
      this.filterSelectOpenA[filterKey] = isOpen;
      return;
    }
    this.filterSelectOpenB[filterKey] = isOpen;
  }

  closeAllDropdowns(): void {
    this.topicAOpen = false;
    this.topicBOpen = false;

    for (const key of Object.keys(this.filterSelectOpenA)) {
      this.filterSelectOpenA[key] = false;
    }

    for (const key of Object.keys(this.filterSelectOpenB)) {
      this.filterSelectOpenB[key] = false;
    }
  }

  getEffectiveOptionsFor(variable: 'A' | 'B', filterKey: FilterKey): string[] {
    const topic = variable === 'A' ? this.selectedTopicA() : this.selectedTopicB();
    const filters = variable === 'A' ? this.filtersA : this.filtersB;
    if (!topic || filters === null) return [];
    return this.filterOptions.getOptions(topic, filterKey, filters);
  }

  onFilterChange(variable: 'A' | 'B', key: FilterKey, value: string) {
    this.onFilterOpenChange(variable, key, false);
    const topic = variable === 'A' ? this.selectedTopicA() : this.selectedTopicB();
    const current = variable === 'A' ? this.filtersA : this.filtersB;
    if (!topic || current === null) return;
    if (!this.filterOptions.getOptions(topic, key, current).includes(value)) return;

    // Re-checks the filters below the changed one (e.g. age groups available for the metric).
    const filters = this.filterOptions.normalize(topic, { ...current, [key]: value });

    if (variable === 'A') {
      this.filtersA = filters;
    } else {
      this.filtersB = filters;
    }
    this.syncScatterState();
  }

  private syncScatterState(): void {
    const topicA = this.selectedTopicA();
    const topicB = this.selectedTopicB();
    if (!topicA || !topicB || this.filtersA === null || this.filtersB === null) return;
    const currentYear = this.scatterState.comparison().varA.filters.year;
    this.scatterState.comparison.set({
      varA: { topic: topicA, filters: { ...this.filtersA, year: currentYear } },
      varB: { topic: topicB, filters: { ...this.filtersB, year: currentYear } },
    });
  }

  processFilters() {
    const topicA = this.selectedTopicA();
    const topicB = this.selectedTopicB();
    if (!topicA || !topicB || this.filtersA === null || this.filtersB === null) {
      this.scatterState.updateComparison(null);
      return;
    }
    this.scatterState.updateComparison({
      varA: { topic: topicA, filters: { ...this.filtersA, year: this.selectedYear() } },
      varB: { topic: topicB, filters: { ...this.filtersB, year: this.selectedYear() } },
    });
  }


  isGenderFilter(filterKey: FilterKey): boolean {
    return filterKey === 'gender';
  }

  isOnlyWomanMode(variable: 'A' | 'B', filterKey: FilterKey): boolean {
    const options = this.getEffectiveOptionsFor(variable, filterKey);
    return options.includes('female') && !options.includes('male');
  }

  toSwitcherGender(genderValue: string | null): 'hombre' | 'mujer' {
    return genderValue === 'male' ? 'hombre' : 'mujer';
  }

  onGenderChange(variable: 'A' | 'B', filterKey: FilterKey, switcherGender: string): void {
    this.onFilterChange(variable, filterKey, switcherGender === 'hombre' ? 'male' : 'female');
  }

  onYearChange(number: number) {
    this.selectedYear.set(number);
    this.filtersA = null;
    this.filtersB = null;
    this.selectedTopicA.set('');
    this.selectedTopicB.set('');
    this.closeAllDropdowns();
  }

}
