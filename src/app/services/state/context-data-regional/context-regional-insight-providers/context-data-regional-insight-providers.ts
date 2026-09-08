import { TOPICS } from '../../../../core/ssot/topics';
import { DataState } from '../../data-state/data-state';
import { MapState } from '../../map-state/map-state';
import { DepartmentRankingCacheService } from '../department-ranking-cache.service';
import { ContextDataRegionalInsight, RegionalTopicKey } from './context-data-regional-insight';
import { IContextRegionalInsightProvider } from './i-context-regional-insight-provider';

export class DepartmentTopicInsightProvider implements IContextRegionalInsightProvider {
  constructor(
    private mapState: MapState,
    private dataState: DataState,
    private rankingCache: DepartmentRankingCacheService,
    private topic: RegionalTopicKey,
  ) {}

  getInsight(): ContextDataRegionalInsight {
    const geoData = this.dataState.geoData$();
    const years = this.getLastFiveYears();
    const currentFilter = this.mapState.mapState$().filters[this.topic] ?? {};
    const department = this.mapState.getSelectedDepartment();

    const values = years.map((year) => {
      if (!geoData || !department) {
        return 0;
      }

      const filter = { ...currentFilter, year };
      const value = this.dataState.getDepartmentValue(department, this.topic, filter);
      return Number(value ?? 0);
    }) as [number, number, number, number, number];

    const hasGender = 'gender' in TOPICS[this.topic].filters;
    const selectedGender = currentFilter['gender'] === 'male' ? 'hombre' : 'mujer';

    const topicFilters = TOPICS[this.topic].filters as Record<string, { options: readonly { value: string | number }[] }>;
    const ageGroupFilter = topicFilters['ageGroup'];
    const selectedAgeGroup = ageGroupFilter
      ? currentFilter['ageGroup'] ?? ageGroupFilter.options[0].value
      : undefined;

    const departmentValue = this.dataState.getDepartmentValue(department!, this.topic, currentFilter);

    const totalYearAndGenderValue = this.dataState.getTotalForTopicYearAndGender(this.topic, currentFilter);
    const avg = this.dataState.getAverageForTopicFilter(this.topic, currentFilter);

    const diff = avg - (departmentValue ?? 0);
    const diffPercentage = avg ? (diff / avg) * -100 : 0;
    const percentageOfTotal = totalYearAndGenderValue ? ((departmentValue ?? 0) / totalYearAndGenderValue) * 100 : 0;

    const ranking = department
      ? this.rankingCache.getDepartmentRanking(this.topic, currentFilter, geoData, department, this.dataState)
      : null;



    return {
      topic: this.topic,
      label: TOPICS[this.topic].label,
      values,
      years,
      selectedGender,
      selectedAgeGroup,
      modeOnlyWoman: !hasGender,
      diffPercentage,
      percentageOfTotal,
      departmentRank: ranking?.rank,
    };
  }

  private getLastFiveYears(): [number, number, number, number, number] {
    const allYears = TOPICS[this.topic].filters.year.options
      .map(option => Number(option.value))
      .sort((a, b) => a - b);

    return allYears.slice(-5) as [number, number, number, number, number];
  }
}
