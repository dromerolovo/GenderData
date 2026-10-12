import { AfterViewInit, Component, ElementRef, OnDestroy, PLATFORM_ID, QueryList, ViewChildren, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { Hero } from '../../components/content/hero/hero';
import { DesafioGlobalSection } from '../../components/metodologia/desafio-global-section/desafio-global-section';
import { PlataformaSection } from '../../components/metodologia/plataforma-section/plataforma-section';
import { AproximacionMetodologicaSection } from '../../components/metodologia/aproximacion-metodologica-section/aproximacion-metodologica-section';
import { FuentesDatosSection } from '../../components/metodologia/fuentes-datos-section/fuentes-datos-section';
import { FormulasSection } from '../../components/metodologia/formulas-section/formulas-section';
import { LimitacionesSection } from '../../components/metodologia/limitaciones-section/limitaciones-section';
import { Newsletter } from '../../components/landing/newsletter/newsletter';
import { Footer } from '../../components/landing/footer/footer';
import { SmoothScroll } from '../../services/ui/smooth-scroll/smooth-scroll';

interface TocNavItem {
  index: string;
  label: string;
}

@Component({
  selector: 'app-metodologia',
  imports: [Hero, TranslocoPipe, DesafioGlobalSection, PlataformaSection, AproximacionMetodologicaSection, FuentesDatosSection, FormulasSection, LimitacionesSection, Newsletter, Footer],
  templateUrl: './metodologia.html',
  styleUrl: './metodologia.scss',
})
export class Metodologia implements AfterViewInit, OnDestroy {
  @ViewChildren('panel') panelRefs!: QueryList<ElementRef<HTMLElement>>;

  private platformId = inject(PLATFORM_ID);
  private smoothScroll = inject(SmoothScroll);
  private observer?: IntersectionObserver;

  activeIndex = signal(0);

  navItems: TocNavItem[] = [
    { index: '01', label: 'metodologia.nav.desafioGlobal' },
    { index: '02', label: 'metodologia.nav.plataforma' },
    { index: '03', label: 'metodologia.nav.aproximacion' },
    { index: '04', label: 'metodologia.nav.fuentesDatos' },
    { index: '05', label: 'metodologia.nav.formulas' },
    { index: '06', label: 'metodologia.nav.limitaciones' },
  ];

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const scrollRoot = document.querySelector('nz-content') as HTMLElement | null;

    this.observer = new IntersectionObserver(
      (entries) => {
        const active = entries.find(entry => entry.isIntersecting);
        if (!active) return;

        const index = this.panelRefs.toArray().findIndex(ref => ref.nativeElement === active.target);
        if (index !== -1) this.activeIndex.set(index);
      },
      { root: scrollRoot, rootMargin: '-15% 0px -75% 0px', threshold: 0 }
    );

    this.panelRefs.forEach(ref => this.observer!.observe(ref.nativeElement));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  scrollToSection(index: number): void {
    const panel = this.panelRefs.get(index)?.nativeElement;
    if (panel) this.smoothScroll.scrollToElement(panel);
  }
}
