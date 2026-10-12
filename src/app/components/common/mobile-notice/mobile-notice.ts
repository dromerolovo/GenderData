import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Newsletter } from '../../landing/newsletter/newsletter';


@Component({
  selector: 'app-mobile-notice',
  imports: [TranslocoPipe, Newsletter],
  templateUrl: './mobile-notice.html',
  styleUrl: './mobile-notice.scss',
})
export class MobileNotice {}
