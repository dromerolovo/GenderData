import { topicHasFilter } from '../../../../core/ssot/topics';
import { DataState } from '../../data-state/data-state';
import { FilterOptions } from '../../filter-options/filter-options';
import { MapState } from '../../map-state/map-state';
import { DepartmentRankingCacheService } from '../department-ranking-cache.service';
import { ContextDataRegionalInsight, RegionalTopicKey } from './context-data-regional-insight';
import { IContextRegionalInsightProvider } from './i-context-regional-insight-provider';

export class DepartmentTopicInsightProvider implements IContextRegionalInsightProvider {
  constructor(
    private mapState: MapState,
    private dataState: DataState,
    private filterOptions: FilterOptions,
    private rankingCache: DepartmentRankingCacheService,
    private topic: RegionalTopicKey,
  ) {}

  getInsight(): ContextDataRegionalInsight {
    const geoData = this.dataState.geoData$();
    const years = this.getLastFiveYears();
    const currentFilter = this.mapState.getTopicFilter(this.topic);
    const department = this.mapState.getSelectedDepartment();

    const values = years.map((year) => {
      if (!geoData || !department) {
        return 0;
      }

      const filter = { ...currentFilter, year };
      const value = this.dataState.getDepartmentValue(department, this.topic, filter);
      return Number(value ?? 0);
    }) as [number, number, number, number, number];

    const hasGender = topicHasFilter(this.topic, 'gender');
    const selectedGender = currentFilter.gender === 'male' ? 'hombre' : 'mujer';

    const departmentValue = department ? this.dataState.getDepartmentValue(department, this.topic, currentFilter) : null;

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
      values,
      years,
      selectedGender,
      selectedAgeGroup: currentFilter.ageGroup,
      ageGroupOptions: this.filterOptions.getOptions(this.topic, 'ageGroup', currentFilter),
      modeOnlyWoman: !hasGender,
      diffPercentage,
      percentageOfTotal,
      departmentRank: ranking?.rank,
    };
  }

  private getLastFiveYears(): [number, number, number, number, number] {
    return this.filterOptions.getYears(this.topic).slice(-5) as [number, number, number, number, number];
  }
}
