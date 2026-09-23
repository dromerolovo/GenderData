import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { DataPrivacyModal } from '../../common/data-privacy-modal/data-privacy-modal';

@Component({
  selector: 'app-footer',
  imports: [TranslocoPipe, DataPrivacyModal],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {}
