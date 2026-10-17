import { Component, OnDestroy, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { Reveal } from '../../../directives/reveal/reveal';
import { DataPrivacyModal } from '../../common/data-privacy-modal/data-privacy-modal';

const CONTACT_EMAIL = 'contacto@genderdata.org';
const EMAIL_HINT_MS = 8000;

type UneteCardKey = 'cite' | 'collaborate' | 'fund';

interface UneteCard {
  key: UneteCardKey;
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
export class Unete implements OnDestroy {
  readonly email = CONTACT_EMAIL;
  readonly cards: UneteCard[] = [
    { key: 'cite', icon: '/assets/icons/unete-cite.svg' },
    { key: 'collaborate', icon: '/assets/icons/unete-collaborate.svg', href: `mailto:${CONTACT_EMAIL}?subject=Colaboraci%C3%B3n` },
    { key: 'fund', icon: '/assets/icons/unete-fund.svg', href: `mailto:${CONTACT_EMAIL}?subject=Financiar%20un%20an%C3%A1lisis` },
  ];

  // Card whose email hint is showing. mailto: links do nothing when the
  // visitor has no email app configured, so we also copy the address.
  emailHint = signal<UneteCardKey | null>(null);

  private platformId = inject(PLATFORM_ID);
  private hintTimer?: ReturnType<typeof setTimeout>;

  onEmailClick(key: UneteCardKey): void {
    if (!isPlatformBrowser(this.platformId)) return;

    navigator.clipboard?.writeText(this.email).catch(() => {});
    this.emailHint.set(key);
    clearTimeout(this.hintTimer);
    this.hintTimer = setTimeout(() => this.emailHint.set(null), EMAIL_HINT_MS);
  }

  ngOnDestroy(): void {
    clearTimeout(this.hintTimer);
  }
}
