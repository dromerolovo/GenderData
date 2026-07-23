import { Component, inject } from '@angular/core';
import { ContextDataBuilder } from '../../../services/state/context-data/context-data-builder';
import { MapState } from '../../../services/state/map-state/map-state';
import { ContextDataInsight } from '../context-data-insight/context-data-insight';
import { getTopicLabelKey } from '../../../core/ssot/topics';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-context-data-area',
  imports: [ContextDataInsight, TranslocoPipe],
  templateUrl: './context-data-area.html',
  styleUrl: './context-data-area.scss',
})
export class ContextDataArea {
  private contextDataBuilder = inject(ContextDataBuilder);
  private mapState = inject(MapState);
  private transloco = inject(TranslocoService);

  get activeTopicLabel(): string {
    const topic = this.mapState.mapState$().activeTopicKey;
    return topic ? this.transloco.translate(getTopicLabelKey(topic)) : this.transloco.translate('common.peru');
  }

  get insights() {
    return this.contextDataBuilder.getInsights();
  }
}
