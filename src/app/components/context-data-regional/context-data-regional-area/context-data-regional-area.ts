import { Component, effect, inject, signal, untracked } from '@angular/core';
import { ContextDataRegionalBuilder } from '../../../services/state/context-data-regional/context-data-regional-builder';
import { RegionalTopicKey, ContextDataRegionalInsight as ContextDataRegionalInsightType } from '../../../services/state/context-data-regional/context-regional-insight-providers/context-data-regional-insight';
import { MapState } from '../../../services/state/map-state/map-state';
import { DataState } from '../../../services/state/data-state/data-state';
import { TOPICS, TopicKey } from '../../../core/ssot/topics';
import { ContextDataRegionalInsight } from '../context-data-regional-insight/context-data-regional-insight';
import { GenderSwitcher } from '../../common/gender-switcher/gender-switcher';
import { AgeGroupDropdown } from '../../common/age-group-dropdown/age-group-dropdown';

type RegionalInsightEntry = { data: ContextDataRegionalInsightType };

const REGIONAL_TOPICS = (Object.keys(TOPICS) as TopicKey[])
  .filter((topic): topic is RegionalTopicKey => topic !== 'population');

@Component({
  selector: 'app-context-data-regional-area',
  imports: [ContextDataRegionalInsight, GenderSwitcher, AgeGroupDropdown],
  templateUrl: './context-data-regional-area.html',
  styleUrl: './context-data-regional-area.scss',
})
export class ContextDataRegionalArea {
  private contextDataRegionalBuilder = inject(ContextDataRegionalBuilder);
  private mapState = inject(MapState);
  private dataState = inject(DataState);

  insights = signal<RegionalInsightEntry[] | null>(null);
  readonly themes = ['purple', 'pink', 'yellow', 'orange'] as const;
  readonly ageGroupOptions = TOPICS['teenage-pregnancy'].filters.ageGroup.options;

  constructor() {
    effect(() => {
      this.mapState.mapState$();
      this.mapState.selectedDepartment$();
      this.dataState.geoData$();

      untracked(() => {
        const nextInsights = REGIONAL_TOPICS.map(topic => ({
          data: this.contextDataRegionalBuilder.buildContextDataRegionalInsight(topic),
        }));

        this.insights.set(nextInsights);
      });
    });
  }

  onGenderChange(topic: RegionalTopicKey, switcherGender: string): void {
    const hasGenderFilter = 'gender' in TOPICS[topic].filters;
    if (!hasGenderFilter) {
      return;
    }

    const genderValue = switcherGender === 'hombre' ? 'male' : 'female';
    this.mapState.updateFilterValue(topic, 'gender', genderValue);
  }

  onAgeGroupChange(topic: RegionalTopicKey, ageGroup: string | number): void {
    if (!('ageGroup' in TOPICS[topic].filters)) {
      return;
    }

    this.mapState.updateFilterValue(topic, 'ageGroup', ageGroup);
  }

}
