import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-team-member-card',
  imports: [],
  templateUrl: './team-member-card.html',
  styleUrl: './team-member-card.scss',
})
export class TeamMemberCard {
  @Input() name = '';
  @Input() role = '';
  @Input() imageSrc = '';
  @Input() imageAlt = '';
}
