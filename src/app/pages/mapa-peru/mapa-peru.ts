import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MapComponent } from '../../components/map/map';
import { MapState } from '../../services/state/map-state/map-state';
import { Subscription } from 'rxjs';
import { getTopicBySlug, getTopicLabel } from '../../core/ssot/topics';

@Component({
  selector: 'app-mapa-peru',
  imports: [MapComponent],
  templateUrl: './mapa-peru.html',
  styleUrl: './mapa-peru.scss',
})
export class MapaPeru implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private mapState = inject(MapState);
  private routeSubscription?: Subscription;

  breadcrumb = '';
  pageTitle = '';

  ngOnInit(): void {
    this.routeSubscription = this.route.params.subscribe(params => {
      const topic = params['topic'];
      const topicKey = getTopicBySlug(topic);
      if (topicKey) {
        this.breadcrumb = `Mapa Peru / ${getTopicLabel(topicKey)}`;
        this.pageTitle = getTopicLabel(topicKey);
        this.mapState.setActiveTopicKey(topicKey);
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
  }
}
