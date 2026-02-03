import { Component, OnDestroy, ElementRef, ViewChild, AfterViewInit, inject, effect } from '@angular/core';
import { Chart, registerables, Scale, LinearScale, CartesianScaleOptions } from 'chart.js';
import { ScatterState, DepartmentScatterPoint, ReferenceLogAdjustment } from '../../../services/state/scatter-state/scatter-state';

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

  private varDataTopicMapping = {
    'human-trafficking': 'Trafico de personas',
    'teenage-pregnancy': 'Embarazo adolescente',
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

    // const departmentData = [
    //   { department: 'Lima', x: 45.2, y: 12.5 },
    //   { department: 'Cusco', x: 38.1, y: 8.3 },
    //   { department: 'Arequipa', x: 52.3, y: 15.2 },
    //   { department: 'La Libertad', x: 41.5, y: 10.8 },
    //   { department: 'Piura', x: 35.7, y: 9.2 },
    //   { department: 'Junín', x: 28.4, y: 7.1 },
    //   { department: 'Lambayeque', x: 33.9, y: 8.9 },
    //   { department: 'Puno', x: 25.2, y: 6.5 },
    //   { department: 'Cajamarca', x: 22.8, y: 5.8 },
    //   { department: 'Loreto', x: 31.5, y: 8.2 },
    //   { department: 'Ancash', x: 29.3, y: 7.6 },
    //   { department: 'Huánuco', x: 18.7, y: 4.9 },
    //   { department: 'San Martín', x: 26.4, y: 6.8 },
    //   { department: 'Ica', x: 39.8, y: 10.3 },
    //   { department: 'Ayacucho', x: 19.5, y: 5.1 },
    //   { department: 'Ucayali', x: 24.1, y: 6.2 },
    //   { department: 'Apurímac', x: 16.3, y: 4.2 },
    //   { department: 'Amazonas', x: 17.9, y: 4.6 },
    //   { department: 'Tacna', x: 42.7, y: 11.1 },
    //   { department: 'Huancavelica', x: 14.2, y: 3.7 },
    //   { department: 'Pasco', x: 20.6, y: 5.3 },
    //   { department: 'Tumbes', x: 30.1, y: 7.8 },
    //   { department: 'Moquegua', x: 37.4, y: 9.7 },
    //   { department: 'Madre de Dios', x: 27.8, y: 7.2 },
    //   { department: 'Callao', x: 48.9, y: 12.7 }
    // ];

    const data = {
      datasets: [
        {
          label: 'Departamentos del Perú',
          data: [],
          backgroundColor: 'rgba(237, 65, 146, 0.6)',
          borderColor: '#ED4192',
          pointRadius: 8,
          pointHoverRadius: 10,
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

            const bgColors = dataset.map((p, i) =>
              i === pointIndex || selectedSet.has(p.department) ? '#ED4192' : 'rgba(237, 65, 146, 0.2)'
            );
            const borderColors = dataset.map((p, i) =>
              i === pointIndex || selectedSet.has(p.department) ? '#fff' : '#ED4192'
            );
            const radii = dataset.map((p, i) =>
              i === pointIndex || selectedSet.has(p.department) ? 10 : 6
            );
            const borderWidths = dataset.map((p, i) =>
              i === pointIndex || selectedSet.has(p.department) ? 2 : 1
            );

            (this.chart!.data.datasets[0] as any).backgroundColor = bgColors;
            (this.chart!.data.datasets[0] as any).borderColor = borderColors;
            (this.chart!.data.datasets[0] as any).pointRadius = radii;
            (this.chart!.data.datasets[0] as any).borderWidth = borderWidths;
            (this.chart!.options as any).crosshairPoint = point;
            (this.chart!.options as any).hoveredPointOnChart = point;

            this.chart!.update();
          } else if (!this.scatterState.hoveredDepartment()) {
            if (selectedSet.size > 0) {
              const bgColors = dataset.map((p) =>
                selectedSet.has(p.department) ? '#ED4192' : 'rgba(237, 65, 146, 0.2)'
              );
              const borderColors = dataset.map((p) =>
                selectedSet.has(p.department) ? '#fff' : '#ED4192'
              );
              const radii = dataset.map((p) =>
                selectedSet.has(p.department) ? 10 : 6
              );
              const borderWidths = dataset.map((p) =>
                selectedSet.has(p.department) ? 2 : 1
              );

              (this.chart!.data.datasets[0] as any).backgroundColor = bgColors;
              (this.chart!.data.datasets[0] as any).borderColor = borderColors;
              (this.chart!.data.datasets[0] as any).pointRadius = radii;
              (this.chart!.data.datasets[0] as any).borderWidth = borderWidths;
            } else {
              (this.chart!.data.datasets[0] as any).backgroundColor = 'rgba(237, 65, 146, 0.6)';
              (this.chart!.data.datasets[0] as any).borderColor = '#ED4192';
              (this.chart!.data.datasets[0] as any).pointRadius = 8;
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
              const min = Math.max(axis.min, 0.001);;
              const max = axis.max;
              const ticks = [];

              let value = Math.pow(2, Math.floor(Math.log2(min)));
              if (value <= 0) value = 1;
              while (value <= max && ticks.length < 20) {
                if (value >= min) {
                  ticks.push({ value });
                }
                value *= 2;
              }

              axis.ticks = ticks;
            },
            title: {
              display: true,
              text: 'Variable A',
              color: 'rgba(255, 255, 255, 0.85)',
              font: {
                size: 14,
                weight: 'bold'
              }
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)'
            },
            ticks: {
              color: 'rgba(255, 255, 255, 0.7)',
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
              const max = axis.max
              const ticks = [];

              let value = Math.pow(2, Math.floor(Math.log2(min)));
              if (value <= 0) value = 1;
              while (value <= max && ticks.length < 20) {
                if (value >= min) {
                  ticks.push({ value });
                }
                value *= 2;
              }

              axis.ticks = ticks;
            },
            title: {
              display: true,
              text: 'Variable B',
              color: 'rgba(255, 255, 255, 0.85)',
              font: {
                size: 14,
                weight: 'bold'
              }
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)'
            },
            ticks: {
              color: 'rgba(255, 255, 255, 0.7)',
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
              color: 'rgba(255, 255, 255, 0.85)',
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

    if (highlightedSet.size === 0) {
      this.chart.setActiveElements([]);
      (this.chart.data.datasets[0] as any).backgroundColor = 'rgba(237, 65, 146, 0.6)';
      (this.chart.data.datasets[0] as any).borderColor = '#ED4192';
      (this.chart.data.datasets[0] as any).pointRadius = 8;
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
      const radii = dataset.map((point) =>
        highlightedSet.has(point.department) ? 10 : 6
      );
      const borderWidths = dataset.map((point) =>
        highlightedSet.has(point.department) ? 2 : 1
      );

      (this.chart.data.datasets[0] as any).backgroundColor = bgColors;
      (this.chart.data.datasets[0] as any).borderColor = borderColors;
      (this.chart.data.datasets[0] as any).pointRadius = radii;
      (this.chart.data.datasets[0] as any).borderWidth = borderWidths;
    }

    this.chart.update();
  }

  private updateChartData(departmentData: DepartmentScatterPoint[]) {
    if (!this.chart) return;

    this.chart.data.datasets[0].data = departmentData;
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
