import { Component, signal, inject } from '@angular/core';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { TranslocoPipe } from '@jsverse/transloco';
import { MapState, DisplayView } from '../../../services/state/map-state/map-state';

@Component({
  selector: 'app-map-display-controls',
  imports: [NzIconModule, TranslocoPipe],
  templateUrl: './map-display-controls.html',
  styleUrl: './map-display-controls.scss',
})
export class MapDisplayControls {

  public mapState = inject(MapState);

  activeView = signal<DisplayView>('2d');

  setView(view: DisplayView): void {
    this.mapState.setDisplayView(view);
  }

}
