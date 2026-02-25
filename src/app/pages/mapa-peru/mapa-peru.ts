import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MapComponent } from '../../components/map/map';
import { MapState } from '../../services/state/map-state/map-state';
import { Subscription } from 'rxjs';
import { getTopicBySlug, getTopicLabel } from '../../core/ssot/topics';
import { MapFilters } from "../../components/map/map-filters/map-filters";
import { MapDensityScale } from "../../components/map/map-density-scale/map-density-scale";

@Component({
  selector: 'app-mapa-peru',
  imports: [MapComponent, MapFilters, MapDensityScale],
  templateUrl: './mapa-peru.html',
  styleUrl: './mapa-peru.scss',
})
export class MapaPeru implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private mapState = inject(MapState);
  private routeSubscription?: Subscription;

  pageTitle = '';

  ngOnInit(): void {
    this.routeSubscription = this.route.params.subscribe(params => {
      const topic = params['topic'];
      const topicKey = getTopicBySlug(topic);
      if (topicKey) {
        this.pageTitle = getTopicLabel(topicKey);
        this.mapState.setActiveTopicKey(topicKey);
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
  }
}
