import { Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';


@Component({
  selector: 'app-mobile-notice',
  imports: [TranslocoPipe],
  templateUrl: './mobile-notice.html',
  styleUrl: './mobile-notice.scss',
})
export class MobileNotice {}
