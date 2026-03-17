import { Component, OnDestroy, ElementRef, ViewChild, AfterViewInit, inject, effect } from '@angular/core';
import { Chart, registerables, Scale, LinearScale, CartesianScaleOptions } from 'chart.js';
import { ScatterState, DepartmentScatterPoint, ReferenceLogAdjustment } from '../../../services/state/scatter-state/scatter-state';
import { TOPICS } from '../../../core/ssot/topics';

Chart.register(...registerables);

@Component({
  selector: 'app-scatter-chart',
  imports: [],
  templateUrl: './scatter-chart.html',
  styleUrl: './scatter-chart.scss',
})
export class ScatterChart implements AfterViewInit, OnDestroy {
  @ViewChild('scatterCanvas', { static: false }) scatterCanvas!: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;
  private scatterState = inject(ScatterState);

  private get varDataTopicMapping() {
    return Object.fromEntries(
      Object.entries(TOPICS).map(([key, config]) => [key, config.label])
    );
  }

  constructor() {
    effect(() => {
      const hovered = this.scatterState.hoveredDepartment();
      const selected = this.scatterState.departmentsSelected();
      const comparison = this.scatterState.comparison();
      const data = this.scatterState.departmentData();

      if (this.chart && data.points.length > 0) {
        (this.chart.options.scales!['x'] as any).title!.text = this.varDataTopicMapping[comparison.varA.topic];
        (this.chart.options.scales!['y'] as any).title!.text = this.varDataTopicMapping[comparison.varB.topic];
        this.updateChartData(data.points);
        this.updateHighlight(hovered, selected);
      }
    });
  }

  ngAfterViewInit() {
    this.createChart();
    this.updateChartData(this.scatterState.departmentData().points);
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

    const data = {
      datasets: [
        {
          label: 'Departamentos del Perú',
          data: [],
          backgroundColor: 'rgba(237, 65, 146, 0.6)',
          borderColor: '#ED4192',
          pointHoverBackgroundColor: '#ED4192',
          pointHoverBorderColor: '#fff',
          pointHoverBorderWidth: 2
        }
      ]
    };

    this.chart = new Chart(ctx, {
      type: 'scatter',
      data: data,
      options: {
        animation: {
          duration: 150
        },
        responsive: true,
        maintainAspectRatio: false,
        onHover: (event, elements) => {
          const dataset = this.chart!.data.datasets[0].data as DepartmentScatterPoint[];
          const selectedDepts = this.scatterState.departmentsSelected();
          const selectedSet = new Set(selectedDepts);

          if (elements.length > 0) {
            const pointIndex = elements[0].index;
            const point = dataset[pointIndex];

            const baseRadii = this.computePopulationRadii(dataset);
            const bgColors = dataset.map((p, i) =>
              i === pointIndex || selectedSet.has(p.department) ? '#ED4192' : 'rgba(237, 65, 146, 0.2)'
            );
            const borderColors = dataset.map((p, i) =>
              i === pointIndex || selectedSet.has(p.department) ? '#fff' : '#ED4192'
            );
            const radii = dataset.map((p, i) =>
              i === pointIndex || selectedSet.has(p.department) ? baseRadii[i] : baseRadii[i]
            );
            const borderWidths = dataset.map((p, i) =>
              i === pointIndex || selectedSet.has(p.department) ? 2 : 1
            );

            (this.chart!.data.datasets[0] as any).backgroundColor = bgColors;
            (this.chart!.data.datasets[0] as any).borderColor = borderColors;
            (this.chart!.data.datasets[0] as any).pointRadius = radii;
            (this.chart!.data.datasets[0] as any).pointHoverRadius = radii;
            (this.chart!.data.datasets[0] as any).borderWidth = borderWidths;
            (this.chart!.options as any).crosshairPoint = point;
            (this.chart!.options as any).hoveredPointOnChart = point;

            this.chart!.update();
          } else if (!this.scatterState.hoveredDepartment()) {
            const baseRadii = this.computePopulationRadii(dataset);
            if (selectedSet.size > 0) {
              const bgColors = dataset.map((p) =>
                selectedSet.has(p.department) ? '#ED4192' : 'rgba(237, 65, 146, 0.2)'
              );
              const borderColors = dataset.map((p) =>
                selectedSet.has(p.department) ? '#fff' : '#ED4192'
              );
              const borderWidths = dataset.map((p) =>
                selectedSet.has(p.department) ? 2 : 1
              );

              (this.chart!.data.datasets[0] as any).backgroundColor = bgColors;
              (this.chart!.data.datasets[0] as any).borderColor = borderColors;
              (this.chart!.data.datasets[0] as any).pointRadius = baseRadii;
              (this.chart!.data.datasets[0] as any).pointHoverRadius = baseRadii;
              (this.chart!.data.datasets[0] as any).borderWidth = borderWidths;
            } else {
              (this.chart!.data.datasets[0] as any).backgroundColor = 'rgba(237, 65, 146, 0.6)';
              (this.chart!.data.datasets[0] as any).borderColor = '#ED4192';
              (this.chart!.data.datasets[0] as any).pointRadius = baseRadii;
              (this.chart!.data.datasets[0] as any).pointHoverRadius = baseRadii;
              (this.chart!.data.datasets[0] as any).borderWidth = 1;
            }
            (this.chart!.options as any).crosshairPoint = null;
            (this.chart!.options as any).hoveredPointOnChart = null;

            this.chart!.update();
          }
        },
        scales: {
          x: {
            type: 'logarithmic',
            position: 'bottom',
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
              display: true,
              text: 'Variable A',
              color: '#3D046C',
              font: {
                size: 14,
                weight: 'bold'
              }
            },
            grid: {
              color: '#E8CEFD'
            },
            ticks: {
              color: '#64748B',
              callback: function(value) {
                const crosshairPoint = (this.chart.options as any).crosshairPoint;
                if (crosshairPoint) {
                  const xScale = this.chart.scales['x'];
                  const tickPixel = xScale.getPixelForValue(value as number);
                  const pointPixel = xScale.getPixelForValue(crosshairPoint.x);

                  if (Math.abs(tickPixel - pointPixel) < 30) {
                    return '';
                  }
                }
                return Number(value).toLocaleString();
              }
            }
          },
          y: {
            type: 'logarithmic',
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
              display: true,
              text: 'Variable B',
              color: '#3D046C',
              font: {
                size: 14,
                weight: 'bold'
              }
            },
            grid: {
              color: '#E8CEFD'
            },
            ticks: {
              color: '#64748B',
              callback: function(value) {
                const crosshairPoint = (this.chart.options as any).crosshairPoint;
                if (crosshairPoint) {
                  const yScale = this.chart.scales['y'];
                  const tickPixel = yScale.getPixelForValue(value as number);
                  const pointPixel = yScale.getPixelForValue(crosshairPoint.y);

                  if (Math.abs(tickPixel - pointPixel) < 20) {
                    return '';
                  }
                }
                return Number(value).toLocaleString();
              }
            }
          }
        },
        plugins: {
          legend: {
            labels: {
              color: '#3D046C',
              font: {
                size: 14
              }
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
      (this.chart.data.datasets[0] as any).backgroundColor = 'rgba(237, 65, 146, 0.6)';
      (this.chart.data.datasets[0] as any).borderColor = '#ED4192';
      (this.chart.data.datasets[0] as any).pointRadius = baseRadii;
      (this.chart.data.datasets[0] as any).pointHoverRadius = baseRadii;
      (this.chart.data.datasets[0] as any).borderWidth = 1;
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
        highlightedSet.has(point.department) ? '#ED4192' : 'rgba(237, 65, 146, 0.2)'
      );
      const borderColors = dataset.map((point) =>
        highlightedSet.has(point.department) ? '#fff' : '#ED4192'
      );
      const borderWidths = dataset.map((point) =>
        highlightedSet.has(point.department) ? 2 : 1
      );

      (this.chart.data.datasets[0] as any).backgroundColor = bgColors;
      (this.chart.data.datasets[0] as any).borderColor = borderColors;
      (this.chart.data.datasets[0] as any).pointRadius = baseRadii;
      (this.chart.data.datasets[0] as any).pointHoverRadius = baseRadii;
      (this.chart.data.datasets[0] as any).borderWidth = borderWidths;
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

  private adjustData(point: number, adjustment: ReferenceLogAdjustment): number {
    if (point == adjustment.replacement) {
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
      ctx.strokeStyle = 'rgba(237, 65, 146, 0.7)';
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
      ctx.font = 'bold 12px sans-serif';

      const adjustment = this.scatterState.departmentData().replacementForLogAdjustment;

      const xValue = point.x === adjustment.replacement ? 0 : point.x;
      const xText = xValue.toLocaleString();

      const yText = point.y.toLocaleString();

      const xTextWidth = ctx.measureText(xText).width;
      const xPadding = 4;

      ctx.fillStyle = '#ED4192';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(xText, xPixel, yScale.bottom + 15);

      const yTextWidth = ctx.measureText(yText).width;
      const yPadding = 4;

      ctx.fillStyle = '#ED4192';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(yText, xScale.left - 12, yPixel);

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
            dataX: point.x === adjustment.replacement ? 0 : point.x,
            dataY: point.y
          };
        })
        .filter((pt): pt is NonNullable<typeof pt> => pt !== null);

      tooltipPoints.forEach((pt) => {
        const text = pt.department;
        const padding = 8;
        ctx.font = 'bold 12px sans-serif';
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
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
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
}
