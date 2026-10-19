import { AfterViewInit, Component, ElementRef, Input, OnDestroy, PLATFORM_ID, ViewChild, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { TeamMemberCard } from '../team-member-card/team-member-card';

export interface TeamCarouselMember {
  nameKey: string;
  roleKey: string;
  image: string;
}

// Copies of the member list rendered side by side; the carousel sits on the
// middle copy and jumps by one copy's width (visually identical) whenever it
// drifts too far, so it loops endlessly in both directions.
const COPIES = 3;
const MIDDLE_COPY = 1;

@Component({
  selector: 'app-team-carousel',
  imports: [TranslocoPipe, TeamMemberCard],
  templateUrl: './team-carousel.html',
  styleUrl: './team-carousel.scss',
})
export class TeamCarousel implements AfterViewInit, OnDestroy {
  @Input()
  set members(members: TeamCarouselMember[]) {
    this.memberCount = members.length;
    this.loopedMembers = Array.from({ length: COPIES }, () => members).flat();
  }

  @ViewChild('track') private track?: ElementRef<HTMLDivElement>;

  loopedMembers: TeamCarouselMember[] = [];
  memberCount = 0;

  private platformId = inject(PLATFORM_ID);
  private resizeObserver?: ResizeObserver;
  private settleTimer?: ReturnType<typeof setTimeout>;
  private target: number | null = null;
  private onScroll = () => {
    clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(() => this.settle(), 150);
  };

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const track = this.track?.nativeElement;
    if (!track) return;

    // Card widths follow the track width, so re-centre whenever it resizes.
    this.resizeObserver = new ResizeObserver(() => this.centre(track));
    this.resizeObserver.observe(track);
    track.addEventListener('scroll', this.onScroll, { passive: true });
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.track?.nativeElement.removeEventListener('scroll', this.onScroll);
    clearTimeout(this.settleTimer);
  }

  isClone(index: number): boolean {
    return Math.floor(index / this.memberCount) !== MIDDLE_COPY;
  }

  scrollByCard(direction: 1 | -1): void {
    const track = this.track?.nativeElement;
    const metrics = track && this.metrics(track);
    if (!track || !metrics) return;

    const { step, setWidth, origin } = metrics;
    // Continue from the pending target so rapid clicks stay card-aligned.
    const base = this.target ?? origin + Math.round((track.scrollLeft - origin) / step) * step;
    let next = base + direction * step;

    if (Math.abs(next - origin) > setWidth / 2) {
      const shift = next > origin ? -setWidth : setWidth;
      track.scrollTo({ left: track.scrollLeft + shift, behavior: 'instant' });
      next += shift;
    }

    this.target = next;
    track.scrollTo({ left: next, behavior: 'smooth' });
  }

  private centre(track: HTMLElement): void {
    const metrics = this.metrics(track);
    if (!metrics) return;
    this.target = null;
    track.scrollTo({ left: metrics.origin, behavior: 'instant' });
  }

  // Once scrolling stops, move back into the middle copy if it drifted out
  // (e.g. after a trackpad swipe).
  private settle(): void {
    const track = this.track?.nativeElement;
    const metrics = track && this.metrics(track);
    this.target = null;
    if (!track || !metrics) return;

    const offset = track.scrollLeft - metrics.origin;
    if (Math.abs(offset) > metrics.setWidth / 2) {
      const shift = offset > 0 ? -metrics.setWidth : metrics.setWidth;
      track.scrollTo({ left: track.scrollLeft + shift, behavior: 'instant' });
    }
  }

  // step: one card plus gap. origin: scroll position that centres the middle copy.
  private metrics(track: HTMLElement): { step: number; setWidth: number; origin: number } | null {
    const items = track.querySelectorAll<HTMLElement>('.team-carousel__item');
    if (this.memberCount === 0 || items.length < 2) return null;

    const step = items[1].offsetLeft - items[0].offsetLeft;
    const setWidth = step * this.memberCount;
    const gap = step - items[0].offsetWidth;
    const origin = setWidth * MIDDLE_COPY + (setWidth - gap) / 2 - track.clientWidth / 2;
    return { step, setWidth, origin };
  }
}
