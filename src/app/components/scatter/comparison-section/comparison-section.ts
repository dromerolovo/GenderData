import { Component, HostListener, inject, OnInit, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { ComparisonDropdown } from '../comparison-dropdown/comparison-dropdown';
import { ScatterState } from '../../../services/state/scatter-state/scatter-state';
import { FilterDescriptor } from '../../../types/FilterTypes';
import { TOPICS, getAllYears, topicHasYear, getTopicLabel, getEffectiveOptions, TopicKey } from '../../../core/ssot/topics';
import { Option } from '../../../types/FilterTypes';
import { YearsFilter } from '../years-filter/years-filter';
import { DepartmentsFilter } from "../departments-filter/departments-filter";

@Component({
  selector: 'app-comparison-section',
  imports: [CommonModule, FormsModule, NzIconModule, ComparisonDropdown, YearsFilter, DepartmentsFilter, DepartmentsFilter],
  templateUrl: './comparison-section.html',
  styleUrl: './comparison-section.scss',
})
export class ComparisonSection implements OnInit {
  private static readonly COLLAPSE_BREAKPOINT = 1400;
  sectionVisible = true;
  sectionVisibleChange = output<boolean>();
  cardACollapsed = false;
  cardBCollapsed = false;
  private scatterState = inject(ScatterState);
  private selectedYear = signal<number>(2023);
  selectedTopicA = signal<TopicKey | "">("");
  selectedTopicB = signal<TopicKey | "">("");

  readonly availableYearsList = getAllYears();

  ngOnInit(): void {
    this.sectionVisible = window.innerWidth >= ComparisonSection.COLLAPSE_BREAKPOINT;
    this.sectionVisibleChange.emit(this.sectionVisible);
  }

  @HostListener('window:resize')
  onResize(): void {
    this.sectionVisible = window.innerWidth >= ComparisonSection.COLLAPSE_BREAKPOINT;
    this.sectionVisibleChange.emit(this.sectionVisible);
  }

  toggleSection(): void {
    this.sectionVisible = !this.sectionVisible;
    this.sectionVisibleChange.emit(this.sectionVisible);
  }

  constructor() {
    const defaults = this.scatterState.comparison();
    this.selectedTopicA.set(defaults.varA.topic);
    this.selectedTopicB.set(defaults.varB.topic);
    this.filtersA = { ...defaults.varA.filters };
    this.filtersB = { ...defaults.varB.filters };
    this.selectedYear.set(defaults.varA.filters['year']);
  }

  availableTopics = computed(() => {
    const year = this.selectedYear();

    return (Object.keys(TOPICS) as TopicKey[])
      .filter(key => topicHasYear(key, year))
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
        .filter(f => f.key !== 'year'),
    ]),
  ]) as Record<TopicKey | '', FilterDescriptor<string | number>[]>;



  filtersA: Record<string, any> = {};
  filtersB: Record<string, any> = {};

  onTopicAChange(dataTopic: TopicKey | '') {
    this.selectedTopicA.set(dataTopic);
    this.filtersA = {};
  }

  onTopicBChange(dataTopic: TopicKey | '') {
    this.selectedTopicB.set(dataTopic);
    this.filtersB = {};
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
  }

  processFilters() {
    this.scatterState.updateComparison(
      this.selectedTopicA() || null,
      {...this.filtersA, year: this.selectedYear()},
      this.selectedTopicB() || null,
      {...this.filtersB, year: this.selectedYear()}
    );
  }


  onYearChange(number: number) {
    this.selectedYear.set(number);
    this.filtersA = {};
    this.filtersB = {};
    this.selectedTopicA.set('');
    this.selectedTopicB.set('');
  }

}
