import { Component, OnDestroy, ElementRef, ViewChild, AfterViewInit, inject, effect, ChangeDetectorRef, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Chart, registerables, Scale, LinearScale, CartesianScaleOptions, ChartEvent } from 'chart.js';
import { ScatterState, DepartmentScatterPoint, ReferenceLogAdjustment, AxisRange } from '../../../services/state/scatter-state/scatter-state';
import { TOPICS, TopicKey, getTopicLabelKey } from '../../../core/ssot/topics';
import { InformationTooltip } from '../../common/information-tooltip/information-tooltip';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

Chart.register(...registerables);

interface ScatterPointTooltipData {
  department: string;
  year: number;
  indicatorALabel: string;
  indicatorBLabel: string;
  indicatorAValue: string;
  indicatorBValue: string;
  indicatorAPeruAverage: string;
  indicatorBPeruAverage: string;
  x: number;
  y: number;
}

@Component({
  selector: 'app-scatter-chart',
  imports: [InformationTooltip, TranslocoPipe],
  templateUrl: './scatter-chart.html',
  styleUrl: './scatter-chart.scss',
})
export class ScatterChart implements AfterViewInit, OnDestroy {
  private transloco = inject(TranslocoService);
  private static readonly AXIS_PADDING_FRACTION = 0.12;
  private static readonly FONT_FAMILY_BASE = '"Plus Jakarta Sans", sans-serif';
  private static readonly X_AXIS_RESERVED_HEIGHT = 58;
  private static readonly Y_AXIS_RESERVED_WIDTH = 88;
  private static readonly BUBBLE_BORDER_COLOR = '#EB476F';
  private static readonly BUBBLE_FILL_ACTIVE = 'rgba(245, 163, 183, 0.32)';
  private static readonly BUBBLE_FILL_INACTIVE = 'rgba(245, 163, 183, 0.04)';
  private static readonly BUBBLE_BORDER_INACTIVE = 'rgba(235, 71, 111, 0.24)';
  private static readonly HOVER_BORDER_COLOR = '#F6833C';
  private static readonly HOVER_FILL_ACTIVE = '#F6833C';
  private static readonly CLICKED_BORDER_COLOR = '#8B0AF5';
  private static readonly CLICKED_FILL_ACTIVE = '#8B0AF5';
  private static readonly SELECTED_BORDER_COLOR = '#F6833C';
  private static readonly SELECTED_FILL_ACTIVE = '#F6833C';
  private static readonly GRID_LINE_COLOR = 'rgba(191, 181, 163, 0.28)';
  @ViewChild('scatterCanvas', { static: false }) scatterCanvas!: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;
  private cdr = inject(ChangeDetectorRef);
  private scatterState = inject(ScatterState);
  private platformId = inject(PLATFORM_ID);
  private xGlobalRange: AxisRange | null = null;
  private yGlobalRange: AxisRange | null = null;
  private xHasZero = false;
  private yHasZero = false;
  private isPlaceholder: boolean | null = null;
  clickedTooltip: ScatterPointTooltipData | null = null;

  constructor() {
    effect(() => {
      const hovered = this.scatterState.hoveredDepartment();
      const selected = this.scatterState.departmentsSelected();
      const data = this.scatterState.departmentData();

      if (!this.chart) return;

      const nowPlaceholder = data.points.length === 0;

      if (nowPlaceholder !== this.isPlaceholder) {
        this.chart.destroy();
        this.isPlaceholder = nowPlaceholder;
        this.clickedTooltip = null;
        if (!nowPlaceholder) {
          this.xGlobalRange = data.xRange;
          this.yGlobalRange = data.yRange;
          this.xHasZero = data.xHasZero;
          this.yHasZero = data.yHasZero;
        }
        this.createChart();
        if (!nowPlaceholder) {
          (this.chart!.options as any).xHasZero = data.xHasZero;
          (this.chart!.options as any).yHasZero = data.yHasZero;
          this.updateChartData(data.points);
          this.updateHighlight(hovered, selected);
        }
        return;
      }

      if (!nowPlaceholder) {
        this.xGlobalRange = data.xRange;
        this.yGlobalRange = data.yRange;
        this.xHasZero = data.xHasZero;
        this.yHasZero = data.yHasZero;
        (this.chart.options as any).xHasZero = data.xHasZero;
        (this.chart.options as any).yHasZero = data.yHasZero;
        this.updateChartData(data.points);
        this.updateHighlight(hovered, selected);

        if (this.clickedTooltip) {
          const refreshed = data.points.find(p => p.department === this.clickedTooltip!.department);
          this.clickedTooltip = refreshed ? this.buildTooltipData(refreshed) : null;
        }
      }
    });
  }

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;

    const data = this.scatterState.departmentData();
    this.isPlaceholder = data.points.length === 0;
    if (!this.isPlaceholder) {
      this.xGlobalRange = data.xRange;
      this.yGlobalRange = data.yRange;
      this.xHasZero = data.xHasZero;
      this.yHasZero = data.yHasZero;
    }
    this.createChart();
    if (!this.isPlaceholder) {
      (this.chart!.options as any).xHasZero = data.xHasZero;
      (this.chart!.options as any).yHasZero = data.yHasZero;
      this.updateChartData(data.points);
      this.updateHighlight(this.scatterState.hoveredDepartment(), this.scatterState.departmentsSelected());
    }
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  private createChart() {
    const ctx = this.scatterCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    Chart.register(this.crosshairPlugin);
    Chart.register(this.multiTooltipPlugin);
    Chart.register(this.chartAreaBorderPlugin);

    if (this.isPlaceholder) {
      this.chart = new Chart(ctx, {
        type: 'scatter',
        data: { datasets: [{ label: '', data: [] }] },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          layout: { padding: { top: 60, right: 52, bottom: 16, left: 50 } },
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: {
            x: {
              type: 'linear',
              min: 0,
              max: 100,
              border: { display: false },
              afterFit: (scale: any) => { scale.height = ScatterChart.X_AXIS_RESERVED_HEIGHT; },
              grid: { color: ScatterChart.GRID_LINE_COLOR, drawTicks: false },
              ticks: {
                color: '#64748B',
                font: { family: ScatterChart.FONT_FAMILY_BASE },
                padding: 18,
                stepSize: 12.5,
                callback: (value: any) => value === 0 ? '0' : Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              },
            },
            y: {
              type: 'linear',
              min: 0,
              max: 1.25,
              border: { display: false },
              afterFit: (scale: any) => { scale.width = ScatterChart.Y_AXIS_RESERVED_WIDTH; },
              grid: { color: ScatterChart.GRID_LINE_COLOR, drawTicks: false },
              ticks: {
                color: '#64748B',
                font: { family: ScatterChart.FONT_FAMILY_BASE },
                padding: 28,
                stepSize: 0.25,
                callback: (value: any) => value === 0 ? '0' : Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
              },
            },
          },
        },
      });
      return;
    }

    const data = {
      datasets: [
        {
          label: 'Departamentos del Perú',
          data: [],
          backgroundColor: ScatterChart.BUBBLE_FILL_ACTIVE,
          borderColor: ScatterChart.BUBBLE_BORDER_COLOR,
          pointBorderColor: ScatterChart.BUBBLE_BORDER_COLOR,
          pointBorderWidth: 1,
          pointHitRadius: 2,
        }
      ]
    };

    this.chart = new Chart(ctx, {
      type: 'scatter',
      data: data,
      options: {
        font: {
          family: ScatterChart.FONT_FAMILY_BASE,
        },
        animation: {
          duration: 220,
          easing: 'easeOutCubic'
        },
        animations: {
          colors: {
            properties: ['backgroundColor', 'borderColor', 'pointBorderColor'],
            duration: 220,
            easing: 'easeOutCubic'
          },
          radius: {
            properties: ['pointRadius', 'pointHoverRadius'],
            duration: 180,
            easing: 'easeOutQuad'
          }
        },
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'nearest',
          intersect: true,
          axis: 'xy',
        },
        hover: {
          mode: 'nearest',
          intersect: true,
          axis: 'xy',
        },
        layout: {
          padding: {
            top: 60,
            right: 52,
            bottom: 16,
            left: 50,
          },
        },
        onClick: (event: ChartEvent, elements) => {
          if (!this.chart) return;

          let hitElements = elements;
          const nativeEvent = event.native;
          if (hitElements.length === 0 && nativeEvent) {
            const nearest = this.chart.getElementsAtEventForMode(
              nativeEvent,
              'nearest',
              { intersect: false },
              false
            );
            hitElements = nearest;
          }

          if (hitElements.length === 0) {
            this.clickedTooltip = null;
            this.updateHighlight(this.scatterState.hoveredDepartment(), this.scatterState.departmentsSelected());
            this.cdr.detectChanges();
            return;
          }

          const dataset = this.chart.data.datasets[0].data as DepartmentScatterPoint[];
          const point = dataset[hitElements[0].index];
          if (!point) return;
          this.clickedTooltip = this.buildTooltipData(point);
          this.updateHighlight(this.scatterState.hoveredDepartment(), this.scatterState.departmentsSelected());
          this.cdr.detectChanges();
        },
        onHover: (event, elements) => {
          const dataset = this.chart!.data.datasets[0].data as DepartmentScatterPoint[];
          const selectedDepts = this.scatterState.departmentsSelected();
          const selectedSet = new Set(selectedDepts);
          const clickedDepartment = this.clickedTooltip?.department ?? null;
          this.scatterCanvas.nativeElement.style.cursor = elements.length > 0 ? 'pointer' : 'default';

          this.chart!.setActiveElements([]);

          if (elements.length > 0) {
            const pointIndex = elements[0].index;
            const point = dataset[pointIndex];

            const baseRadii = this.computePopulationRadii(dataset);
            const bgColors = dataset.map((p, i) =>
              clickedDepartment && p.department === clickedDepartment
                ? ScatterChart.CLICKED_FILL_ACTIVE
                : i === pointIndex
                ? ScatterChart.HOVER_FILL_ACTIVE
                : ScatterChart.BUBBLE_FILL_INACTIVE
            );
            const borderColors = dataset.map((p, i) =>
              clickedDepartment && p.department === clickedDepartment
                ? ScatterChart.CLICKED_BORDER_COLOR
                : i === pointIndex
                ? ScatterChart.HOVER_BORDER_COLOR
                : ScatterChart.BUBBLE_BORDER_INACTIVE
            );

            (this.chart!.data.datasets[0] as any).backgroundColor = bgColors;
            (this.chart!.data.datasets[0] as any).pointBorderColor = borderColors;
            (this.chart!.data.datasets[0] as any).pointRadius = baseRadii;
            (this.chart!.data.datasets[0] as any).pointHoverRadius = baseRadii;
            (this.chart!.options as any).crosshairPoint = point;
            (this.chart!.options as any).hoveredPointOnChart = point;

            this.chart!.update();
          } else if (!this.scatterState.hoveredDepartment()) {
            const baseRadii = this.computePopulationRadii(dataset);
            if (clickedDepartment) {
              const bgColors = dataset.map((p) =>
                p.department === clickedDepartment
                  ? ScatterChart.CLICKED_FILL_ACTIVE
                  : ScatterChart.BUBBLE_FILL_INACTIVE
              );
              const borderColors = dataset.map((p) =>
                p.department === clickedDepartment
                  ? ScatterChart.CLICKED_BORDER_COLOR
                  : ScatterChart.BUBBLE_BORDER_INACTIVE
              );
              (this.chart!.data.datasets[0] as any).backgroundColor = bgColors;
              (this.chart!.data.datasets[0] as any).pointBorderColor = borderColors;
            } else if (selectedSet.size > 0) {
              const bgColors = dataset.map((p) =>
                clickedDepartment && p.department === clickedDepartment
                  ? ScatterChart.CLICKED_FILL_ACTIVE
                  : selectedSet.has(p.department)
                  ? ScatterChart.SELECTED_FILL_ACTIVE
                  : ScatterChart.BUBBLE_FILL_INACTIVE
              );
              const borderColors = dataset.map((p) =>
                clickedDepartment && p.department === clickedDepartment
                  ? ScatterChart.CLICKED_BORDER_COLOR
                  : selectedSet.has(p.department)
                  ? ScatterChart.SELECTED_BORDER_COLOR
                  : ScatterChart.BUBBLE_BORDER_INACTIVE
              );
              (this.chart!.data.datasets[0] as any).backgroundColor = bgColors;
              (this.chart!.data.datasets[0] as any).pointBorderColor = borderColors;
            } else {
              const bgColors = dataset.map((p) =>
                clickedDepartment && p.department === clickedDepartment
                  ? ScatterChart.CLICKED_FILL_ACTIVE
                  : ScatterChart.BUBBLE_FILL_ACTIVE
              );
              const borderColors = dataset.map((p) =>
                clickedDepartment && p.department === clickedDepartment
                  ? ScatterChart.CLICKED_BORDER_COLOR
                  : ScatterChart.BUBBLE_BORDER_COLOR
              );
              (this.chart!.data.datasets[0] as any).backgroundColor = bgColors;
              (this.chart!.data.datasets[0] as any).pointBorderColor = borderColors;
            }
            (this.chart!.data.datasets[0] as any).pointRadius = baseRadii;
            (this.chart!.data.datasets[0] as any).pointHoverRadius = baseRadii;
            (this.chart!.options as any).crosshairPoint = null;
            (this.chart!.options as any).hoveredPointOnChart = null;

            this.chart!.update();
          }
        },
        scales: {
          x: {
            type: 'logarithmic',
            position: 'bottom',
            border: {
              display: false,
            },
            afterDataLimits: (axis) => {
              const range = this.xGlobalRange;
              const logMin = Math.log10(Math.max(range?.min ?? axis.min, 0.001));
              const logMax = Math.log10(range?.max ?? axis.max);
              const padding = (logMax - logMin) * ScatterChart.AXIS_PADDING_FRACTION;
              axis.min = Math.pow(10, logMin - padding);
              axis.max = Math.pow(10, logMax + padding);
            },
            afterBuildTicks: (axis) => {
              const min = Math.max(axis.min, 0.001);
              const max = axis.max;
              const count = 9;
              const logMin = Math.log10(min);
              const logMax = Math.log10(max);
              const ticks = [];
              for (let i = 0; i < count; i++) {
                const logVal = logMin + (i / (count - 1)) * (logMax - logMin);
                ticks.push({ value: Math.pow(10, logVal) });
              }
              axis.ticks = ticks;
            },
            title: {
              display: false,
            },
            afterFit: (scale: any) => {
              scale.height = ScatterChart.X_AXIS_RESERVED_HEIGHT;
            },
            grid: {
                color: ScatterChart.GRID_LINE_COLOR,
              drawTicks: false,
            },
            ticks: {
              color: '#64748B',
              font: {
                family: ScatterChart.FONT_FAMILY_BASE,
              },
              padding: 18,
              callback: function(value, index) {
                const crosshairPoint = (this.chart.options as any).crosshairPoint;
                if (crosshairPoint) {
                  const xScale = this.chart.scales['x'];
                  const tickPixel = xScale.getPixelForValue(value as number);
                  const pointPixel = xScale.getPixelForValue(crosshairPoint.x);

                  if (Math.abs(tickPixel - pointPixel) < 30) {
                    return '';
                  }
                }
                if (index === 0) {
                  return '0';
                }
                return Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
              }
            }
          },
          y: {
            type: 'logarithmic',
            border: {
              display: false,
            },
            afterDataLimits: (axis) => {
              const range = this.yGlobalRange;
              const logMin = Math.log10(Math.max(range?.min ?? axis.min, 0.001));
              const logMax = Math.log10(range?.max ?? axis.max);
              const padding = (logMax - logMin) * ScatterChart.AXIS_PADDING_FRACTION;
              axis.min = Math.pow(10, logMin - padding);
              axis.max = Math.pow(10, logMax + padding);
            },
            afterBuildTicks: (axis) => {
              const min = Math.max(axis.min, 0.001);
              const max = axis.max;
              const count = 6;
              const logMin = Math.log10(min);
              const logMax = Math.log10(max);
              const ticks = [];
              for (let i = 0; i < count; i++) {
                const logVal = logMin + (i / (count - 1)) * (logMax - logMin);
                ticks.push({ value: Math.pow(10, logVal) });
              }
              axis.ticks = ticks;
            },
            title: {
              display: false,
            },
            afterFit: (scale: any) => {
              scale.width = ScatterChart.Y_AXIS_RESERVED_WIDTH;
            },
            grid: {
                color: ScatterChart.GRID_LINE_COLOR,
              drawTicks: false,
            },
            ticks: {
              color: '#64748B',
              font: {
                family: ScatterChart.FONT_FAMILY_BASE,
              },
              padding: 28,
              callback: function(value, index) {
                const crosshairPoint = (this.chart.options as any).crosshairPoint;
                if (crosshairPoint) {
                  const yScale = this.chart.scales['y'];
                  const tickPixel = yScale.getPixelForValue(value as number);
                  const pointPixel = yScale.getPixelForValue(crosshairPoint.y);

                  if (Math.abs(tickPixel - pointPixel) < 20) {
                    return '';
                  }
                }
                if (index === 0) {
                  return '0';
                }
                return Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
              }
            }
          }
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            enabled: false
          }
        }
      }
    });
  }

  private updateHighlight(hoveredDepartment: string | null, selectedDepartments: string[]) {
    if (!this.chart) return;
    const dataset = this.chart.data.datasets[0].data as DepartmentScatterPoint[];
    const clickedDepartment = this.clickedTooltip?.department ?? null;

    const highlightedSet = new Set(selectedDepartments);
    if (hoveredDepartment) {
      highlightedSet.add(hoveredDepartment);
    }

    const baseRadii = this.computePopulationRadii(dataset);

    if (highlightedSet.size === 0) {
      this.chart.setActiveElements([]);
      const bgColors = dataset.map((point) =>
        clickedDepartment && point.department === clickedDepartment
          ? ScatterChart.CLICKED_FILL_ACTIVE
          : clickedDepartment
            ? ScatterChart.BUBBLE_FILL_INACTIVE
            : ScatterChart.BUBBLE_FILL_ACTIVE
      );
      const borderColors = dataset.map((point) =>
        clickedDepartment && point.department === clickedDepartment
          ? ScatterChart.CLICKED_BORDER_COLOR
          : clickedDepartment
            ? ScatterChart.BUBBLE_BORDER_INACTIVE
            : ScatterChart.BUBBLE_BORDER_COLOR
      );
      (this.chart.data.datasets[0] as any).backgroundColor = bgColors;
      (this.chart.data.datasets[0] as any).pointBorderColor = borderColors;
      (this.chart.data.datasets[0] as any).pointRadius = baseRadii;
      (this.chart.data.datasets[0] as any).pointHoverRadius = baseRadii;
      (this.chart.options as any).crosshairPoint = null;
      (this.chart.options as any).hoveredFromList = null;
    } else {
      const highlightedIndices = dataset
        .map((point, i) => highlightedSet.has(point.department) ? i : -1)
        .filter(i => i !== -1);

      this.chart.setActiveElements(
        highlightedIndices.map(index => ({ datasetIndex: 0, index }))
      );

      if (hoveredDepartment) {
        const hoveredIndex = dataset.findIndex(p => p.department === hoveredDepartment);
        if (hoveredIndex !== -1) {
          const point = dataset[hoveredIndex];
          (this.chart.options as any).crosshairPoint = point;
          (this.chart.options as any).hoveredFromList = point;
        }
      } else {
        (this.chart.options as any).crosshairPoint = null;
        (this.chart.options as any).hoveredFromList = null;
      }

      const bgColors = dataset.map((point) =>
        clickedDepartment && point.department === clickedDepartment
          ? ScatterChart.CLICKED_FILL_ACTIVE
          : hoveredDepartment && point.department === hoveredDepartment
          ? ScatterChart.HOVER_FILL_ACTIVE
          : highlightedSet.has(point.department)
            ? ScatterChart.SELECTED_FILL_ACTIVE
            : ScatterChart.BUBBLE_FILL_INACTIVE
      );

      const borderColors = dataset.map((point) =>
        clickedDepartment && point.department === clickedDepartment
          ? ScatterChart.CLICKED_BORDER_COLOR
          : hoveredDepartment && point.department === hoveredDepartment
          ? ScatterChart.HOVER_BORDER_COLOR
          : highlightedSet.has(point.department)
            ? ScatterChart.SELECTED_BORDER_COLOR
            : ScatterChart.BUBBLE_BORDER_INACTIVE
      );

      (this.chart.data.datasets[0] as any).backgroundColor = bgColors;
      (this.chart.data.datasets[0] as any).pointBorderColor = borderColors;
      (this.chart.data.datasets[0] as any).pointRadius = baseRadii;
      (this.chart.data.datasets[0] as any).pointHoverRadius = baseRadii;
    }

    this.chart.update();
  }

  private computePopulationRadii(points: DepartmentScatterPoint[], baseRadius = 0): number[] {
    const MIN_R = 5;
    const MAX_R = 30;
    const populations = points.map(p => Math.max(p.population, 1));
    const logMin = Math.log10(Math.min(...populations));
    const logMax = Math.log10(Math.max(...populations));
    const range = logMax - logMin || 1;
    return populations.map(pop => {
      const normalized = Math.pow((Math.log10(pop) - logMin) / range, 1.5);
      return MIN_R + normalized * (MAX_R - MIN_R) + baseRadius;
    });
  }

  private updateChartData(departmentData: DepartmentScatterPoint[]) {
    if (!this.chart) return;

    const sorted = [...departmentData].sort((a, b) => a.population - b.population);
    const radii = this.computePopulationRadii(sorted);
    this.chart.data.datasets[0].data = sorted;
    (this.chart.data.datasets[0] as any).pointRadius = radii;
    (this.chart.data.datasets[0] as any).pointHoverRadius = radii;
    this.chart.update();
  }

  private adjustData(point: number, replacement: number): number {
    if (point === replacement) {
      return 0;
    }
    return point;
  }

  closeTooltip(): void {
    this.clickedTooltip = null;
    this.updateHighlight(this.scatterState.hoveredDepartment(), this.scatterState.departmentsSelected());
    this.cdr.detectChanges();
  }

  private buildTooltipData(point: DepartmentScatterPoint): ScatterPointTooltipData {
    const chart = this.chart;
    const comparison = this.scatterState.comparison();
    const year = Number(comparison.varA.filters['year'] ?? comparison.varB.filters['year'] ?? 2024);
    const dataset = (chart?.data.datasets[0].data as DepartmentScatterPoint[]) ?? [];
    const adjustment = this.scatterState.departmentData().replacementForLogAdjustment;

    const xRaw = this.adjustData(point.x, adjustment.xReplacement);
    const yRaw = this.adjustData(point.y, adjustment.yReplacement);
    const xAverage = this.computeAxisAverage(dataset, 'x', adjustment.xReplacement);
    const yAverage = this.computeAxisAverage(dataset, 'y', adjustment.yReplacement);

    const metricA = comparison.varA.filters['metric'] as string | undefined;
    const metricB = comparison.varB.filters['metric'] as string | undefined;
    const indicatorATopic = comparison.varA.topic as TopicKey;
    const indicatorBTopic = comparison.varB.topic as TopicKey;

    const coords = this.computeTooltipCoordinates(point);

    return {
      department: point.department,
      year,
      indicatorALabel: this.transloco.translate(getTopicLabelKey(indicatorATopic)),
      indicatorBLabel: this.transloco.translate(getTopicLabelKey(indicatorBTopic)),
      indicatorAValue: this.formatMetricValue(xRaw, metricA),
      indicatorBValue: this.formatMetricValue(yRaw, metricB),
      indicatorAPeruAverage: this.formatAverageValue(xAverage, metricA),
      indicatorBPeruAverage: this.formatAverageValue(yAverage, metricB),
      x: coords.x,
      y: coords.y,
    };
  }

  private computeAxisAverage(
    points: DepartmentScatterPoint[],
    axis: 'x' | 'y',
    replacement: number
  ): number {
    if (!points.length) return 0;
    const values = points
      .map(point => this.adjustData(axis === 'x' ? point.x : point.y, replacement))
      .filter((value): value is number => Number.isFinite(value));

    if (!values.length) return 0;
    const total = values.reduce((acc, current) => acc + current, 0);
    return total / values.length;
  }

  private formatMetricValue(value: number, metric: string | undefined): string {
    const inhabitants = this.transloco.translate('common.inhabitants');
    if (metric === 'perHundredThousand') {
      return `${value.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 })} / 100k ${inhabitants}`;
    }
    if (metric === 'perThousand') {
      return `${value.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 })} / 1k ${inhabitants}`;
    }
    return `${Math.round(value).toLocaleString()} ${this.transloco.translate('comparison.casesUnit')}`;
  }

  private formatAverageValue(value: number, metric: string | undefined): string {
    if (metric === 'perHundredThousand' || metric === 'perThousand') {
      return value.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    }
    return Math.round(value).toLocaleString();
  }

  getMetricStrongPart(metricValue: string): string {
    const slashIndex = metricValue.indexOf('/');
    if (slashIndex === -1) {
      return metricValue;
    }
    return `${metricValue.slice(0, slashIndex).trim()} /`;
  }

  getMetricLabelPart(metricValue: string): string {
    const slashIndex = metricValue.indexOf('/');
    if (slashIndex === -1) {
      return '';
    }
    return ` ${metricValue.slice(slashIndex + 1).trim()}`;
  }

  private computeTooltipCoordinates(point: DepartmentScatterPoint): { x: number; y: number } {
    if (!this.chart) {
      return { x: 16, y: 16 };
    }

    const xScale = this.chart.scales['x'];
    const yScale = this.chart.scales['y'];
    const tooltipWidth = 260;
    const tooltipHeight = 360;
    const horizontalOffset = 25;
    const margin = 12;
    const pointX = xScale.getPixelForValue(point.x);
    const pointY = yScale.getPixelForValue(point.y);
    const chartWidth = this.chart.width;
    const chartHeight = this.chart.height;
    const canvasRect = this.scatterCanvas.nativeElement.getBoundingClientRect();

    const shouldShowOnRight = pointX <= chartWidth / 2;
    let x = shouldShowOnRight
      ? pointX + horizontalOffset
      : pointX - tooltipWidth - horizontalOffset;

    if (x < margin || x + tooltipWidth > chartWidth - margin) {
      x = shouldShowOnRight
        ? pointX - tooltipWidth - horizontalOffset
        : pointX + horizontalOffset;
    }

    const preferredY = pointY - tooltipHeight / 2;
    const minY = margin;
    const maxY = Math.max(margin, chartHeight - tooltipHeight - margin);

    const viewportX = canvasRect.left + x;
    const viewportY = canvasRect.top + preferredY;
    const viewportMinX = margin;
    const viewportMaxX = Math.max(viewportMinX, window.innerWidth - tooltipWidth - margin);
    const viewportMinY = margin;
    const viewportMaxY = Math.max(viewportMinY, window.innerHeight - tooltipHeight - margin);

    const clampedViewportX = Math.min(Math.max(viewportX, viewportMinX), viewportMaxX);
    const clampedViewportY = Math.min(Math.max(viewportY, viewportMinY), viewportMaxY);

    return {
      x: clampedViewportX,
      y: clampedViewportY,
    };
  }

private crosshairPlugin = {                                                                                                                              
    id: 'crosshairPlugin',
    afterDraw: (chart: Chart) => {
      const point = (chart.options as any).crosshairPoint;
      if (!point) return;

      const ctx = chart.ctx;
      const xScale = chart.scales['x'];
      const yScale = chart.scales['y'];

      const xPixel = xScale.getPixelForValue(point.x);
      const yPixel = yScale.getPixelForValue(point.y);

      ctx.save();
      ctx.strokeStyle = ScatterChart.HOVER_BORDER_COLOR;
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);

      
      ctx.beginPath();
      ctx.moveTo(xPixel, yPixel);
      ctx.lineTo(xPixel, yScale.bottom);
      ctx.stroke();

      
      ctx.beginPath();
      ctx.moveTo(xPixel, yPixel);
      ctx.lineTo(xScale.left, yPixel);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.font = `700 12px ${ScatterChart.FONT_FAMILY_BASE}`;

      const adjustment = this.scatterState.departmentData().replacementForLogAdjustment;

      const xValue = this.adjustData(point.x, adjustment.xReplacement);
      const xText = xValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      const yValue = this.adjustData(point.y, adjustment.yReplacement);
      const yText = yValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      const xTextWidth = ctx.measureText(xText).width;
      const xPadding = 4;

      ctx.fillStyle = ScatterChart.HOVER_BORDER_COLOR;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(xText, xPixel, yScale.bottom + 19);

      const yTextWidth = ctx.measureText(yText).width;
      const yPadding = 4;

      ctx.fillStyle = ScatterChart.HOVER_BORDER_COLOR;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(yText, xScale.left - 28, yPixel);

      ctx.restore();
    }
  };

  private multiTooltipPlugin = {
    id: 'multiTooltipPlugin',
    afterDraw: (chart: Chart) => {
      const ctx = chart.ctx;
      const dataset = chart.data.datasets[0].data as DepartmentScatterPoint[];
      const adjustment = this.scatterState.departmentData().replacementForLogAdjustment;

      const selectedDepts = this.scatterState.departmentsSelected();
      const tooltipDepartments = new Set<string>(selectedDepts);

      const hoveredOnChart = (chart.options as any).hoveredPointOnChart as DepartmentScatterPoint | null;
      const hoveredFromList = (chart.options as any).hoveredFromList as DepartmentScatterPoint | null;

      if (hoveredOnChart && !tooltipDepartments.has(hoveredOnChart.department)) {
        tooltipDepartments.add(hoveredOnChart.department);
      }
      if (hoveredFromList && !hoveredOnChart && !tooltipDepartments.has(hoveredFromList.department)) {
        tooltipDepartments.add(hoveredFromList.department);
      }

      if (tooltipDepartments.size === 0) return;

      ctx.save();

      
      const tooltipPoints = Array.from(tooltipDepartments)
        .map(dept => {
          const point = dataset.find(p => p.department === dept);
          if (!point) return null;
          return {
            department: dept,
            x: chart.scales['x'].getPixelForValue(point.x),
            y: chart.scales['y'].getPixelForValue(point.y),
            dataX: this.adjustData(point.x, adjustment.xReplacement),
            dataY: this.adjustData(point.y, adjustment.yReplacement)
          };
        })
        .filter((pt): pt is NonNullable<typeof pt> => pt !== null);

      tooltipPoints.forEach((pt) => {
        const text = pt.department;
        const padding = 8;
        ctx.font = `700 12px ${ScatterChart.FONT_FAMILY_BASE}`;
        const textMetrics = ctx.measureText(text);
        const boxWidth = textMetrics.width + padding * 2;
        const boxHeight = 24;

        
        let tooltipX = pt.x + 12;
        let tooltipY = pt.y - boxHeight - 8;

        if(tooltipX + boxWidth > chart.width) {
          tooltipX = pt.x - boxWidth - 12;
        }

        if(tooltipY < 0) {
          tooltipY = pt.y + 12;
        }
        
        ctx.fillStyle = '#B8143C';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(tooltipX, tooltipY, boxWidth, boxHeight, 4);
        ctx.fill();
        ctx.stroke();

        
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, tooltipX + padding, tooltipY + boxHeight / 2);
      });

      ctx.restore();
    }
  };

  private chartAreaBorderPlugin = {
    id: 'chartAreaBorderPlugin',
    beforeDatasetsDraw: (chart: Chart) => {
      const { chartArea, ctx } = chart;
      if (!chartArea) return;

      ctx.save();
      ctx.strokeStyle = ScatterChart.GRID_LINE_COLOR;
      ctx.lineWidth = 1;
      ctx.strokeRect(
        chartArea.left,
        chartArea.top,
        chartArea.right - chartArea.left,
        chartArea.bottom - chartArea.top
      );
      ctx.restore();
    }
  };

}
