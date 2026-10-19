import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Hero } from '../../components/content/hero/hero';
import { TextBlock } from '../../components/content/text-block/text-block';
import { CenteredBlock } from '../../components/content/centered-block/centered-block';
import { TeamCarousel, TeamCarouselMember } from '../../components/content/team-carousel/team-carousel';
import { Newsletter } from '../../components/landing/newsletter/newsletter';
import { Footer } from '../../components/landing/footer/footer';
import { Unete } from '../../components/landing/unete/unete';
import { Reveal } from '../../directives/reveal/reveal';
import { CursorTooltip } from '../../directives/cursor-tooltip/cursor-tooltip';

@Component({
  selector: 'app-about-us',
  imports: [Hero, TextBlock, CenteredBlock, TeamCarousel, Newsletter, Footer, Unete, Reveal, CursorTooltip, TranslocoPipe],
  templateUrl: './about-us.html',
  styleUrl: './about-us.scss',
})
export class AboutUs {
  readonly teamMembers: TeamCarouselMember[] = [
    { nameKey: 'aboutUs.team.members.katy.name', roleKey: 'aboutUs.team.members.katy.role', image: '/assets/images/team/Katy.png' },
    { nameKey: 'aboutUs.team.members.diego.name', roleKey: 'aboutUs.team.members.diego.role', image: '/assets/images/team/Diego.png' },
    { nameKey: 'aboutUs.team.members.miluzka.name', roleKey: 'aboutUs.team.members.miluzka.role', image: '/assets/images/team/Miluzka.png' },
    { nameKey: 'aboutUs.team.members.vinicius.name', roleKey: 'aboutUs.team.members.vinicius.role', image: '/assets/images/team/Vini.png' },
  ];
}
