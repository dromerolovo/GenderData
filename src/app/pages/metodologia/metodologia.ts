import { AfterViewInit, Component, ElementRef, OnDestroy, PLATFORM_ID, QueryList, ViewChild, ViewChildren, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { Hero } from '../../components/content/hero/hero';

interface MethodologySection {
  index: string;
  label: string;
  title: string;
  body: string;
}

@Component({
  selector: 'app-metodologia',
  imports: [Hero, TranslocoPipe],
  templateUrl: './metodologia.html',
  styleUrl: './metodologia.scss',
})
export class Metodologia implements AfterViewInit, OnDestroy {
  @ViewChild('scrollContainer') scrollContainerRef!: ElementRef<HTMLElement>;
  @ViewChildren('panel') panelRefs!: QueryList<ElementRef<HTMLElement>>;

  private platformId = inject(PLATFORM_ID);
  private observer?: IntersectionObserver;

  activeIndex = signal(0);

  sections: MethodologySection[] = [
    {
      index: '01',
      label: 'Desafío Global',
      title: 'El desafío global de los datos de género',
      body: 'El desafío global ya no es únicamente producir más datos de género, sino transformarlos en evidencia accesible, contextualizada y útil para comprender patrones estructurales de desigualdad y actuar sobre ellos.',
    },
    {
      index: '02',
      label: 'La Plataforma',
      title: 'La plataforma',
      body: 'Texto de relleno: aquí describiremos cómo GenderData centraliza indicadores, mapas y comparaciones en un solo lugar para facilitar el acceso a la información y su interpretación.',
    },
    {
      index: '03',
      label: 'Aproximación Metodológica',
      title: 'Aproximación metodológica',
      body: 'Texto de relleno: aquí explicaremos el enfoque utilizado para procesar, validar y estandarizar los indicadores presentados en la plataforma.',
    },
    {
      index: '04',
      label: 'Fuentes de Datos',
      title: 'Fuentes de datos',
      body: 'Texto de relleno: aquí listaremos las fuentes oficiales de datos utilizadas, su periodicidad de actualización y su nivel de desagregación territorial.',
    },
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!mostVisible) return;

        const index = this.panelRefs.toArray().findIndex(ref => ref.nativeElement === mostVisible.target);
        if (index !== -1) this.activeIndex.set(index);
      },
      { root: this.scrollContainerRef.nativeElement, threshold: [0.35, 0.6] }
    );

    this.panelRefs.forEach(ref => this.observer!.observe(ref.nativeElement));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  scrollToSection(index: number): void {
    this.panelRefs.get(index)?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
