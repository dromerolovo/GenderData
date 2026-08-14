import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TeamMemberCard } from '../team-member-card/team-member-card';

export interface TeamCarouselMember {
  nameKey: string;
  roleKey: string;
  image: string;
}

@Component({
  selector: 'app-team-carousel',
  imports: [TranslocoPipe, TeamMemberCard],
  templateUrl: './team-carousel.html',
  styleUrl: './team-carousel.scss',
})
export class TeamCarousel {
  @Input() members: TeamCarouselMember[] = [];

  @ViewChild('track') private track?: ElementRef<HTMLDivElement>;

  scrollByCard(direction: 1 | -1): void {
    const track = this.track?.nativeElement;
    if (!track) return;

    const card = track.querySelector<HTMLElement>('.team-carousel__item');
    const step = card ? card.offsetWidth + 24 : track.clientWidth * 0.8;
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  }
}
