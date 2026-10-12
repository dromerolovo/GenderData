import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { FilterOptions } from './filter-options';
import { DataState } from '../data-state/data-state';
import { MapState } from '../map-state/map-state';
import { DepartmentProperties, GeoData, TopicData } from '../../../core/ssot/topics';

function trafficking(year: number, all: number): TopicData {
  return {
    [year]: {
      total: all,
      male: { incidences: { until17: 1, all: 1 }, perHundredThousand: { all: 0.5 } },
      female: { incidences: { until17: 2, from18to29: 3, all: all }, perHundredThousand: { all: 1.5 } },
    },
  };
}

function department(name: string, years: number[]): DepartmentProperties {
  return {
    departmentName: name,
    humanTraffickingData: Object.assign({}, ...years.map(year => trafficking(year, 5))),
    teenagePregnancyData: {
      2024: {
        total: 10,
        incidences: { until14: 1, from15to19: 9, all: 10 },
        perThousand: { until14: 0.1, from15to19: 0.9, all: 0.5 },
        population: { until14: 100, from15to19: 200 },
      },
    },
    rapeData: trafficking(2024, 4),
    feminicideData: { 2023: { total: 2, incidences: 2, perHundredThousand: 0.9 } },
    populationData: { 2024: { total: 300, all: 300, male: 140, female: 160 } },
  };
}

const geoData: GeoData = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', geometry: { type: 'Point', coordinates: [0, 0] }, properties: department('Lima', [2023, 2024]) },
    { type: 'Feature', geometry: { type: 'Point', coordinates: [0, 0] }, properties: department('Cusco', [2022, 2024]) },
  ],
};

describe('FilterOptions', () => {
  let options: FilterOptions;
  const data = signal<GeoData | null>(null);

  beforeEach(() => {
    data.set(geoData);
    TestBed.configureTestingModule({
      providers: [{ provide: DataState, useValue: { geoData$: data } }],
    });
    options = TestBed.inject(FilterOptions);
  });

  it('reads the years of every department, ascending', () => {
    expect(options.getYears('human-trafficking')).toEqual([2022, 2023, 2024]);
  });

  it('reads options in data order and skips non-option keys', () => {
    const filter = { year: 2024, gender: 'female', metric: 'incidences', ageGroup: null };
    expect(options.getOptions('human-trafficking', 'gender', filter)).toEqual(['male', 'female']);
    expect(options.getOptions('human-trafficking', 'ageGroup', filter)).toEqual(['until17', 'from18to29', 'all']);
    expect(options.getOptions('teenage-pregnancy', 'metric', filter)).toEqual(['incidences', 'perThousand']);
  });

  it('only offers the options under the selected levels', () => {
    const rate = { year: 2024, gender: 'female', metric: 'perHundredThousand', ageGroup: null };
    expect(options.getOptions('human-trafficking', 'ageGroup', rate)).toEqual(['all']);
  });

  it('builds the default filter: latest year, preferred defaults, null for missing filters', () => {
    expect(options.buildDefaultFilter('human-trafficking')).toEqual({
      year: 2024, gender: 'female', metric: 'incidences', ageGroup: 'all',
    });
    expect(options.buildDefaultFilter('feminicide')).toEqual({
      year: 2023, gender: null, metric: 'incidences', ageGroup: null,
    });
  });

  it('normalize replaces values that are no longer options', () => {
    const filter = { year: 2024, gender: 'female', metric: 'perHundredThousand', ageGroup: 'until17' };
    expect(options.normalize('human-trafficking', filter).ageGroup).toBe('all');
  });

  it('is empty before the data is loaded', () => {
    data.set(null);
    expect(options.isReady()).toBe(false);
    expect(options.getYears('human-trafficking')).toEqual([]);
  });
});

describe('MapState filters', () => {
  const data = signal<GeoData | null>(null);
  let mapState: MapState;

  beforeEach(() => {
    data.set(null);
    TestBed.configureTestingModule({
      providers: [{ provide: DataState, useValue: { geoData$: data } }],
    });
    mapState = TestBed.inject(MapState);
  });

  it('has no filters until the data is loaded', () => {
    expect(mapState.isReady()).toBe(false);
    data.set(geoData);
    expect(mapState.isReady()).toBe(true);
    expect(mapState.getTopicFilter('population')).toEqual({ year: 2024, gender: 'female', metric: null, ageGroup: null });
  });

  it('re-checks dependent filters when a value changes', () => {
    data.set(geoData);
    mapState.updateFilterValue('human-trafficking', 'ageGroup', 'until17');
    mapState.updateFilterValue('human-trafficking', 'metric', 'perHundredThousand');
    expect(mapState.getTopicFilter('human-trafficking').ageGroup).toBe('all');
  });

  it('ignores values that are not options', () => {
    data.set(geoData);
    mapState.updateFilterValue('human-trafficking', 'gender', 'unknown');
    expect(mapState.getTopicFilter('human-trafficking').gender).toBe('female');
  });
});
