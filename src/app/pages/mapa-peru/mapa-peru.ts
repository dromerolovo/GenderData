import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { MapComponent } from '../../components/map/map';
import { MapFilters } from '../../components/map/map-filters/map-filters';
import { ContextDataArea } from '../../components/context-data/context-data-area/context-data-area';
import { MapState } from '../../services/state/map-state/map-state';
import { ScrollCue } from '../../services/ui/scroll-cue/scroll-cue';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-mapa-peru',
  imports: [MapComponent, MapFilters, ContextDataArea, TranslocoPipe],
  templateUrl: './mapa-peru.html',
  styleUrl: './mapa-peru.scss',
})
export class MapaPeru implements AfterViewInit, OnDestroy {
  private mapState = inject(MapState);
  private scrollCue = inject(ScrollCue);
  private platformId = inject(PLATFORM_ID);
  private resizeObserver?: ResizeObserver;

  @ViewChild('mapArea', { read: ElementRef }) private mapArea?: ElementRef<HTMLElement>;
  @ViewChild('scrollContainer', { read: ElementRef }) private scrollContainer?: ElementRef<HTMLElement>;
  @ViewChild('insightsSection', { read: ElementRef }) private insightsSection?: ElementRef<HTMLElement>;

  get hasActiveTopic(): boolean {
    return this.mapState.mapState$().activeTopicKey !== null;
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.scrollCue.register(() => this.scrollToInsights());

    this.updateScrollCuePosition();
    this.scrollContainer?.nativeElement.addEventListener('scroll', this.updateScrollCuePosition, { passive: true });
    window.addEventListener('resize', this.updateScrollCuePosition);

    if (this.mapArea?.nativeElement) {
      this.resizeObserver = new ResizeObserver(() => this.updateScrollCuePosition());
      this.resizeObserver.observe(this.mapArea.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.scrollCue.unregister();
    this.scrollContainer?.nativeElement.removeEventListener('scroll', this.updateScrollCuePosition);

    if (isPlatformBrowser(this.platformId)) {
      window.removeEventListener('resize', this.updateScrollCuePosition);
    }

    this.resizeObserver?.disconnect();
  }

  scrollToInsights(): void {
    this.insightsSection?.nativeElement.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  private updateScrollCuePosition = (): void => {
    const mapAreaElement = this.mapArea?.nativeElement;

    if (!mapAreaElement) {
      return;
    }

    const rect = mapAreaElement.getBoundingClientRect();
    this.scrollCue.setPosition(rect.bottom, rect.left + rect.width / 2);
  };
}
