import { AfterViewInit, Component, ElementRef, OnDestroy, PLATFORM_ID, QueryList, ViewChildren, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { SectionHeader } from '../../components/content/section-header/section-header';
import { Newsletter } from '../../components/landing/newsletter/newsletter';
import { Footer } from '../../components/landing/footer/footer';
import { Reveal } from '../../directives/reveal/reveal';
import { SmoothScroll } from '../../services/ui/smooth-scroll/smooth-scroll';

interface GlossaryTerm {
  index: string;
  labelKey: string;
  descriptionKey: string;
}

@Component({
  selector: 'app-gender-inequality',
  imports: [SectionHeader, Newsletter, Footer, Reveal, TranslocoPipe],
  templateUrl: './gender-inequality.html',
  styleUrl: './gender-inequality.scss',
})
export class GenderInequality implements AfterViewInit, OnDestroy {
  @ViewChildren('panel') panelRefs!: QueryList<ElementRef<HTMLElement>>;

  private platformId = inject(PLATFORM_ID);
  private smoothScroll = inject(SmoothScroll);
  private observer?: IntersectionObserver;

  activeIndex = signal(0);

  glossaryTerms: GlossaryTerm[] = [
    { index: '01', labelKey: 'genderInequality.glossary.terms.brechaGenero.label', descriptionKey: 'genderInequality.glossary.terms.brechaGenero.description' },
    { index: '02', labelKey: 'genderInequality.glossary.terms.interseccionalidad.label', descriptionKey: 'genderInequality.glossary.terms.interseccionalidad.description' },
    { index: '03', labelKey: 'genderInequality.glossary.terms.lgbtiq.label', descriptionKey: 'genderInequality.glossary.terms.lgbtiq.description' },
    { index: '04', labelKey: 'genderInequality.glossary.terms.vbg.label', descriptionKey: 'genderInequality.glossary.terms.vbg.description' },
    { index: '05', labelKey: 'genderInequality.glossary.terms.vcm.label', descriptionKey: 'genderInequality.glossary.terms.vcm.description' },
    { index: '06', labelKey: 'genderInequality.glossary.terms.violenciaEstructural.label', descriptionKey: 'genderInequality.glossary.terms.violenciaEstructural.description' },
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

  scrollToTerm(index: number): void {
    const panel = this.panelRefs.get(index)?.nativeElement;
    if (panel) this.smoothScroll.scrollToElement(panel);
  }
}
