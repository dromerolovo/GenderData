import { Component, inject, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComparisonSection } from '../../components/scatter/comparison-section/comparison-section';
import { ScatterChart } from '../../components/scatter/scatter-chart/scatter-chart';
import { YearsSlider } from '../../components/scatter/years-slider/years-slider';
import { DepartmentsFilter } from '../../components/scatter/departments-filter/departments-filter';
import { ScatterAxisLabels } from '../../components/scatter/scatter-axis-labels/scatter-axis-labels';
import { DataState } from '../../services/state/data-state/data-state';
import { MapState } from '../../services/state/map-state/map-state';
import { ScatterState } from '../../services/state/scatter-state/scatter-state';

@Component({
  selector: 'app-scatter-page',
  imports: [CommonModule, ComparisonSection, ScatterChart, YearsSlider, DepartmentsFilter, ScatterAxisLabels],
  templateUrl: './scatter-page.html',
  styleUrl: './scatter-page.scss',
})
export class ScatterPage {
  private static readonly MIN_SCATTER_YEAR = 2020;
  private static readonly MAX_SCATTER_YEAR = 2024;
  private static readonly YEAR_STEP_DURATION_MS = 850;

  sidebarOpen = true;
  isPlaying = false;
  private playbackFrameId: number | null = null;
  private transitionFromYear: number | null = null;
  private transitionToYear: number | null = null;
  private transitionProgress = 0;

  private dataState = inject(DataState);
  private mapState = inject(MapState);
  private scatterState = inject(ScatterState);
  private zone = inject(NgZone);

  get totalPopulation(): number | null {
    const year = this.mapState.getActiveFilter()['year'];
    return this.dataState.getTotalPopulation(year);
  }

  get currentScatterYear(): number {
    return this.scatterState.comparison().varA.filters['year'] ?? 2024;
  }

  onYearChange(year: number): void {
    if (this.isPlaying) {
      this.stopPlayback(false);
    }

    const current = this.scatterState.comparison();
    this.scatterState.comparison.set({
      varA: { ...current.varA, filters: { ...current.varA.filters, year } },
      varB: { ...current.varB, filters: { ...current.varB.filters, year } },
    });

    this.scatterState.clearYearTransition();
  }

  onPlayChange(playing: boolean): void {
    if (playing) {
      this.startPlayback();
      return;
    }

    this.stopPlayback(true);
  }

  private startPlayback(): void {
    const currentYear = this.currentScatterYear;
    if (currentYear >= ScatterPage.MAX_SCATTER_YEAR) {
      this.isPlaying = false;
      this.scatterState.clearYearTransition();
      return;
    }

    this.stopPlayback(false);
    this.isPlaying = true;
    this.startSegment(currentYear, currentYear + 1);
  }

  private startSegment(fromYear: number, toYear: number): void {
    this.transitionFromYear = fromYear;
    this.transitionToYear = toYear;
    this.transitionProgress = 0;

    let segmentStart = 0;
    const step = (timestamp: number) => {
      if (!this.isPlaying || this.transitionFromYear == null || this.transitionToYear == null) {
        return;
      }

      if (segmentStart === 0) {
        segmentStart = timestamp;
      }

      const elapsed = timestamp - segmentStart;
      const progress = Math.min(1, elapsed / ScatterPage.YEAR_STEP_DURATION_MS);
      this.transitionProgress = progress;
      this.scatterState.setYearTransition(this.transitionFromYear, this.transitionToYear, progress);

      if (progress >= 1) {
        this.zone.run(() => {
          this.commitYear(this.transitionToYear!);

          if (this.transitionToYear! >= ScatterPage.MAX_SCATTER_YEAR) {
            this.stopPlayback(false);
            return;
          }

          this.startSegment(this.transitionToYear!, this.transitionToYear! + 1);
        });
        return;
      }

      this.playbackFrameId = requestAnimationFrame(step);
    };

    this.playbackFrameId = requestAnimationFrame(step);
  }

  private commitYear(year: number): void {
    const current = this.scatterState.comparison();
    this.scatterState.comparison.set({
      varA: { ...current.varA, filters: { ...current.varA.filters, year } },
      varB: { ...current.varB, filters: { ...current.varB.filters, year } },
    });
    this.scatterState.clearYearTransition();
  }

  private stopPlayback(commitNearestYear: boolean): void {
    if (this.playbackFrameId !== null) {
      cancelAnimationFrame(this.playbackFrameId);
      this.playbackFrameId = null;
    }

    if (
      commitNearestYear &&
      this.transitionFromYear != null &&
      this.transitionToYear != null
    ) {
      const committedYear = this.transitionProgress >= 0.5 ? this.transitionToYear : this.transitionFromYear;
      this.commitYear(committedYear);
    } else if (
      !commitNearestYear &&
      this.transitionToYear != null
    ) {
      // Ensure slider and state land on the exact segment target when autoplay stops.
      this.commitYear(this.transitionToYear);
    } else {
      this.scatterState.clearYearTransition();
    }

    this.transitionFromYear = null;
    this.transitionToYear = null;
    this.transitionProgress = 0;
    this.isPlaying = false;
  }
}

