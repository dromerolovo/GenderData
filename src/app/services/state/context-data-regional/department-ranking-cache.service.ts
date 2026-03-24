import { Injectable } from '@angular/core';
import { TopicKey } from '../../../core/ssot/topics';
import { DataState } from '../data-state/data-state';

export type DepartmentRanking = {
  rank: number;
  percentile: number;
  value: number;
};

type RankingSnapshot = {
  byDepartment: Map<string, DepartmentRanking>;
};

@Injectable({ providedIn: 'root' })
export class DepartmentRankingCacheService {
  private cache = new Map<string, RankingSnapshot>();
  private lastGeoDataRef: unknown = null;

  getDepartmentRanking(
    topic: TopicKey,
    filter: Record<string, any>,
    geoData: any,
    department: string,
    dataState: DataState,
  ): DepartmentRanking | null {
    if (!geoData || !department) {
      return null;
    }

    if (this.lastGeoDataRef !== geoData) {
      this.cache.clear();
      this.lastGeoDataRef = geoData;
    }

    const key = this.buildCacheKey(topic, filter);
    const snapshot = this.cache.get(key) ?? this.buildSnapshot(topic, filter, geoData, dataState);

    if (!this.cache.has(key)) {
      this.cache.set(key, snapshot);
    }

    return snapshot.byDepartment.get(department) ?? null;
  }

  private buildCacheKey(topic: TopicKey, filter: Record<string, any>): string {
    const normalizedFilter = Object.keys(filter)
      .sort()
      .map((key) => `${key}:${String(filter[key])}`)
      .join('|');

    return `${topic}|${normalizedFilter}`;
  }

  private buildSnapshot(
    topic: TopicKey,
    filter: Record<string, any>,
    geoData: any,
    dataState: DataState,
  ): RankingSnapshot {
    const departmentValues = new Map<string, number>();

    for (const feature of geoData.features ?? []) {
      const departmentName = String(feature?.properties?.['departmentName'] ?? '');
      if (!departmentName) {
        continue;
      }

      const value = dataState.getDepartmentValue(departmentName, topic, filter);
      departmentValues.set(departmentName, Number(value ?? 0));
    }

    const sortedDepartments = Array.from(departmentValues.entries())
      .sort((a, b) => b[1] - a[1]);

    const byDepartment = new Map<string, DepartmentRanking>();
    let previousValue: number | null = null;
    let currentRank = 0;

    sortedDepartments.forEach(([departmentName, value], index) => {
      if (previousValue === null || value !== previousValue) {
        currentRank = index + 1;
        previousValue = value;
      }

      const totalDepartments = sortedDepartments.length;
      const percentile = totalDepartments <= 1
        ? 100
        : ((totalDepartments - currentRank) / (totalDepartments - 1)) * 100;

      byDepartment.set(departmentName, {
        rank: currentRank,
        percentile,
        value,
      });
    });

    return {
      byDepartment,
    };
  }
}