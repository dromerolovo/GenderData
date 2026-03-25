import { Component, OnDestroy, ElementRef, ViewChild, AfterViewInit, inject, effect } from '@angular/core';
import { Chart, registerables, Scale, LinearScale, CartesianScaleOptions } from 'chart.js';
import { ScatterState, DepartmentScatterPoint, ReferenceLogAdjustment, AxisRange } from '../../../services/state/scatter-state/scatter-state';

Chart.register(...registerables);

@Component({
  selector: 'app-scatter-chart',
  imports: [],
  templateUrl: './scatter-chart.html',
  styleUrl: './scatter-chart.scss',
})
export class ScatterChart implements AfterViewInit, OnDestroy {
  private static readonly AXIS_PADDING_FRACTION = 0.12;
  private static readonly FONT_FAMILY_BASE = '"Plus Jakarta Sans", sans-serif';
  private static readonly X_AXIS_RESERVED_HEIGHT = 72;
  private static readonly Y_AXIS_RESERVED_WIDTH = 88;
  private static readonly BUBBLE_BORDER_COLOR = '#EB476F';
  private static readonly BUBBLE_FILL_ACTIVE = 'rgba(245, 163, 183, 0.32)';
  private static readonly BUBBLE_FILL_INACTIVE = 'rgba(245, 163, 183, 0.14)';
  private static readonly HOVER_BORDER_COLOR = '#F6833C';
  private static readonly HOVER_FILL_ACTIVE = '#F6833C';
  private static readonly SELECTED_BORDER_COLOR = '#F6833C';
  private static readonly SELECTED_FILL_ACTIVE = '#F6833C';
  private static readonly GRID_LINE_COLOR = 'rgba(191, 181, 163, 0.28)';
  @ViewChild('scatterCanvas', { static: false }) scatterCanvas!: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;
  private scatterState = inject(ScatterState);
  private xGlobalRange: AxisRange | null = null;
  private yGlobalRange: AxisRange | null = null;
  private xHasZero = false;
  private yHasZero = false;

  constructor() {
    effect(() => {
      const hovered = this.scatterState.hoveredDepartment();
      const selected = this.scatterState.departmentsSelected();
      const data = this.scatterState.departmentData();

      if (this.chart) {
        this.xGlobalRange = data.xRange;
        this.yGlobalRange = data.yRange;
        this.xHasZero = data.xHasZero;
        this.yHasZero = data.yHasZero;
        (this.chart.options as any).xHasZero = data.xHasZero;
        (this.chart.options as any).yHasZero = data.yHasZero;
        this.updateChartData(data.points);
        this.updateHighlight(hovered, selected);
      }
    });
  }

  ngAfterViewInit() {
    const data = this.scatterState.departmentData();
    this.xGlobalRange = data.xRange;
    this.yGlobalRange = data.yRange;
    this.xHasZero = data.xHasZero;
    this.yHasZero = data.yHasZero;
    this.createChart();
    (this.chart!.options as any).xHasZero = data.xHasZero;
    (this.chart!.options as any).yHasZero = data.yHasZero;
    this.updateChartData(data.points);
    this.updateHighlight(this.scatterState.hoveredDepartment(), this.scatterState.departmentsSelected());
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
    Chart.register(this.legendSpacingPlugin);

    const data = {
      datasets: [
        {
          label: 'Departamentos del Perú',
          data: [],
          backgroundColor: ScatterChart.BUBBLE_FILL_ACTIVE,
          borderColor: ScatterChart.BUBBLE_BORDER_COLOR,
          pointBorderColor: ScatterChart.BUBBLE_BORDER_COLOR,
          pointBorderWidth: 1,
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
          duration: 150
        },
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: {
            top: 40,
            right: 52,
            bottom: 42,
            left: 50,
          },
        },
        onHover: (event, elements) => {
          const dataset = this.chart!.data.datasets[0].data as DepartmentScatterPoint[];
          const selectedDepts = this.scatterState.departmentsSelected();
          const selectedSet = new Set(selectedDepts);

          this.chart!.setActiveElements([]);

          if (elements.length > 0) {
            const pointIndex = elements[0].index;
            const point = dataset[pointIndex];

            const baseRadii = this.computePopulationRadii(dataset);
            const bgColors = dataset.map((p, i) =>
              i === pointIndex
                ? ScatterChart.HOVER_FILL_ACTIVE
                : selectedSet.has(p.department)
                  ? ScatterChart.SELECTED_FILL_ACTIVE
                  : ScatterChart.BUBBLE_FILL_INACTIVE
            );
            const borderColors = dataset.map((p, i) =>
              i === pointIndex
                ? ScatterChart.HOVER_BORDER_COLOR
                : selectedSet.has(p.department)
                  ? ScatterChart.SELECTED_BORDER_COLOR
                  : ScatterChart.BUBBLE_BORDER_COLOR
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
            if (selectedSet.size > 0) {
              const bgColors = dataset.map((p) =>
                selectedSet.has(p.department)
                  ? ScatterChart.SELECTED_FILL_ACTIVE
                  : ScatterChart.BUBBLE_FILL_INACTIVE
              );
              const borderColors = dataset.map((p) =>
                selectedSet.has(p.department)
                  ? ScatterChart.SELECTED_BORDER_COLOR
                  : ScatterChart.BUBBLE_BORDER_COLOR
              );
              (this.chart!.data.datasets[0] as any).backgroundColor = bgColors;
              (this.chart!.data.datasets[0] as any).pointBorderColor = borderColors;
            } else {
              (this.chart!.data.datasets[0] as any).backgroundColor = ScatterChart.BUBBLE_FILL_ACTIVE;
              (this.chart!.data.datasets[0] as any).pointBorderColor = ScatterChart.BUBBLE_BORDER_COLOR;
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
            align: 'end',
            labels: {
              color: '#3D046C',
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 18,
              font: {
                family: ScatterChart.FONT_FAMILY_BASE,
                size: 14
              },
              generateLabels: (chart) => {
                const labels = Chart.defaults.plugins.legend.labels.generateLabels(chart);
                return labels.map((label) => ({
                  ...label,
                  fillStyle: ScatterChart.BUBBLE_FILL_ACTIVE,
                  strokeStyle: ScatterChart.BUBBLE_BORDER_COLOR,
                  lineWidth: 1,
                }));
              },
            }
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

    const highlightedSet = new Set(selectedDepartments);
    if (hoveredDepartment) {
      highlightedSet.add(hoveredDepartment);
    }

    const baseRadii = this.computePopulationRadii(dataset);

    if (highlightedSet.size === 0) {
      this.chart.setActiveElements([]);
      (this.chart.data.datasets[0] as any).backgroundColor = ScatterChart.BUBBLE_FILL_ACTIVE;
      (this.chart.data.datasets[0] as any).pointBorderColor = ScatterChart.BUBBLE_BORDER_COLOR;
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
        hoveredDepartment && point.department === hoveredDepartment
          ? ScatterChart.HOVER_FILL_ACTIVE
          : highlightedSet.has(point.department)
            ? ScatterChart.SELECTED_FILL_ACTIVE
            : ScatterChart.BUBBLE_FILL_INACTIVE
      );

      const borderColors = dataset.map((point) =>
        hoveredDepartment && point.department === hoveredDepartment
          ? ScatterChart.HOVER_BORDER_COLOR
          : highlightedSet.has(point.department)
            ? ScatterChart.SELECTED_BORDER_COLOR
            : ScatterChart.BUBBLE_BORDER_COLOR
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

  private legendSpacingPlugin = {
    id: 'legendSpacingPlugin',
    beforeInit: (chart: Chart) => {
      const chartWithLegend = chart as Chart & { legend?: { fit: () => void; height: number; __extraSpacingApplied?: boolean } };
      const legend = chartWithLegend.legend;
      if (!legend || legend.__extraSpacingApplied) return;

      const originalFit = legend.fit;
      legend.fit = function fitWithExtraSpacing(this: { fit: () => void; height: number }) {
        originalFit.bind(this)();
        this.height += 22;
      };

      legend.__extraSpacingApplied = true;
    }
  };
}
