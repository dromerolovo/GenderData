import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Reveal } from '../../../directives/reveal/reveal';
import { DataPrivacyModal } from '../../common/data-privacy-modal/data-privacy-modal';

interface UneteCard {
  key: 'cite' | 'collaborate' | 'fund';
  icon: string;
  // No href: the CTA opens the data use and privacy modal instead.
  href?: string;
}

@Component({
  selector: 'app-unete',
  imports: [TranslocoPipe, Reveal, DataPrivacyModal],
  templateUrl: './unete.html',
  styleUrl: './unete.scss',
})
export class Unete {
  readonly cards: UneteCard[] = [
    { key: 'cite', icon: '/assets/icons/unete-cite.svg' },
    { key: 'collaborate', icon: '/assets/icons/unete-collaborate.svg', href: 'mailto:contacto@genderdata.org?subject=Colaboraci%C3%B3n' },
    { key: 'fund', icon: '/assets/icons/unete-fund.svg', href: 'mailto:contacto@genderdata.org?subject=Financiar%20un%20an%C3%A1lisis' },
  ];
}
