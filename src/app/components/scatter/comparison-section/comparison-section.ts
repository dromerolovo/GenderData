import { Component, HostListener, inject, OnInit, output, signal, computed, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { ScatterState } from '../../../services/state/scatter-state/scatter-state';
import { FilterDescriptor } from '../../../types/FilterTypes';
import { TOPICS, getAllYears, topicHasYear, getTopicLabel, getEffectiveOptions, getTopicLabelKey, getFilterLabelKey, getOptionLabelKey, getAgeGroupOptionLabelKey, TopicKey } from '../../../core/ssot/topics';
import { Option } from '../../../types/FilterTypes';
import { GenderSwitcher } from '../../common/gender-switcher/gender-switcher';
import { InformationTooltip } from '../../common/information-tooltip/information-tooltip';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-comparison-section',
  imports: [CommonModule, FormsModule, NzIconModule, NzSelectModule, GenderSwitcher, InformationTooltip, TranslocoPipe],
  templateUrl: './comparison-section.html',
  styleUrl: './comparison-section.scss',
})
export class ComparisonSection implements OnInit {
  protected readonly getTopicLabelKey = getTopicLabelKey;
  protected readonly getFilterLabelKey = getFilterLabelKey;
  protected readonly getOptionLabelKey = getOptionLabelKey;
  protected readonly getAgeGroupOptionLabelKey = getAgeGroupOptionLabelKey;
  private static readonly COLLAPSE_BREAKPOINT = 1400;
  sectionVisible = true;
  sectionVisibleChange = output<boolean>();
  cardACollapsed = false;
  cardBCollapsed = false;
  topicAOpen = false;
  topicBOpen = false;
  filterSelectOpenA: Record<string, boolean> = {};
  filterSelectOpenB: Record<string, boolean> = {};
  private scatterState = inject(ScatterState);
  private platformId = inject(PLATFORM_ID);
  private selectedYear = signal<number>(2024);
  selectedTopicA = signal<TopicKey | "">("");
  selectedTopicB = signal<TopicKey | "">("");

  readonly availableYearsList = getAllYears();

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.sectionVisible = window.innerWidth >= ComparisonSection.COLLAPSE_BREAKPOINT;
    }
    this.sectionVisibleChange.emit(this.sectionVisible);
  }

  @HostListener('window:resize')
  onResize(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.sectionVisible = window.innerWidth >= ComparisonSection.COLLAPSE_BREAKPOINT;
    }
    this.sectionVisibleChange.emit(this.sectionVisible);
  }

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
    this.selectedYear.set(defaults.varA.filters['year'] ?? 2024);
    this.filtersA = this.initFilters(defaults.varA.topic);
    this.filtersB = this.initFilters(defaults.varB.topic);
    this.syncScatterState();
  }

  availableTopics = computed(() => {
    const year = this.selectedYear();

    return (Object.keys(TOPICS) as TopicKey[])
      .filter(key => key !== "population" && topicHasYear(key, year))
      .map(key => ({ label: getTopicLabel(key), value: key }));
  })  


  dataTopics = (Object.keys(TOPICS) as TopicKey[]).map(key => ({
    label: getTopicLabel(key),
    value: key,
  }));

  topicFilters = Object.fromEntries([
    ['', []],
    ...(Object.keys(TOPICS) as TopicKey[]).map(key => [
      key,
      (Object.values(TOPICS[key].filters) as FilterDescriptor<string | number>[])
        .filter(f => f.key !== 'year' && f.key !== 'metric'),
    ]),
  ]) as Record<TopicKey | '', FilterDescriptor<string | number>[]>;



  filtersA: Record<string, any> = {};
  filtersB: Record<string, any> = {};

  private initFilters(topic: TopicKey | ''): Record<string, any> {
    const filters: Record<string, any> = {};
    if (!topic) return filters;
    const topicDef = TOPICS[topic as TopicKey].filters as Record<string, any>;
    if ('metric' in topicDef) {
      const metricOptions = topicDef['metric'].options as ReadonlyArray<{ value: string }>;
      const hasPerThousand = metricOptions.some(o => o.value === 'perThousand');
      filters['metric'] = hasPerThousand ? 'perThousand' : 'perHundredThousand';
    }
    for (const [key] of Object.entries(topicDef)) {
      if (key === 'year' || key === 'metric') continue;
      const effective = getEffectiveOptions(topic as TopicKey, key, filters);
      filters[key] = effective[0]?.value;
    }
    return filters;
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

  getEffectiveOptionsFor(variable: 'A' | 'B', filterKey: string): readonly Option<string | number>[] {
    const topic = variable === 'A' ? this.selectedTopicA() : this.selectedTopicB();
    if (!topic) return [];
    const filters = variable === 'A' ? this.filtersA : this.filtersB;
    return getEffectiveOptions(topic as TopicKey, filterKey, filters);
  }

  onFilterChange(variable: 'A' | 'B', key: string, value: any) {
    const filters = variable === 'A' ? this.filtersA : this.filtersB;
    filters[key] = value;
    this.onFilterOpenChange(variable, key, false);

    if (key === 'metric') {
      const topic = variable === 'A' ? this.selectedTopicA() : this.selectedTopicB();
      if (!topic) return;
      const topicFilters = TOPICS[topic as TopicKey].filters;
      for (const [fKey, descriptor] of Object.entries(topicFilters)) {
        if (!descriptor.optionFilter) continue;
        const effective = getEffectiveOptions(topic as TopicKey, fKey, filters);
        if (!effective.some(opt => opt.value === filters[fKey])) {
          filters[fKey] = effective[0]?.value;
        }
      }
    }

    this.syncScatterState();
  }

  private syncScatterState(): void {
    const topicA = this.selectedTopicA();
    const topicB = this.selectedTopicB();
    if (!topicA || !topicB) return;
    const currentYear = this.scatterState.comparison().varA.filters['year'];
    this.scatterState.comparison.set({
      varA: { topic: topicA, filters: { ...this.filtersA, year: currentYear } },
      varB: { topic: topicB, filters: { ...this.filtersB, year: currentYear } },
    });
  }

  processFilters() {
    this.scatterState.updateComparison(
      this.selectedTopicA() || null,
      {...this.filtersA, year: this.selectedYear()},
      this.selectedTopicB() || null,
      {...this.filtersB, year: this.selectedYear()}
    );
  }


  isGenderFilter(filterKey: string): boolean {
    return filterKey === 'gender';
  }

  isOnlyWomanMode(variable: 'A' | 'B', filterKey: string): boolean {
    const options = this.getEffectiveOptionsFor(variable, filterKey);
    return options.some(o => o.value === 'female') && !options.some(o => o.value === 'male');
  }

  toSwitcherGender(genderValue: unknown): 'hombre' | 'mujer' {
    return genderValue === 'male' ? 'hombre' : 'mujer';
  }

  onGenderChange(variable: 'A' | 'B', filterKey: string, switcherGender: string): void {
    this.onFilterChange(variable, filterKey, switcherGender === 'hombre' ? 'male' : 'female');
  }

  onYearChange(number: number) {
    this.selectedYear.set(number);
    this.filtersA = {};
    this.filtersB = {};
    this.selectedTopicA.set('');
    this.selectedTopicB.set('');
    this.closeAllDropdowns();
  }

}
