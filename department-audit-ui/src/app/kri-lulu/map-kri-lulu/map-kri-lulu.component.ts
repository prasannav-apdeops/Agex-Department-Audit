import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder } from '@angular/forms';
import { RiskMonitorService } from '../services/risk-monitor.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Kri } from '../models/risk-monitoring';

@Component({
  selector: 'grc-map-kri-lulu',
  templateUrl: './map-kri-lulu.component.html',
  styleUrls: ['./map-kri-lulu.component.scss']
})
export class MapKriLuluComponent implements OnInit {
  public kri: Kri;
  public mapPage: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public title: string = "Create KRI";
  public routerSubscription: Subscription;
  public isDisabled = true;

  constructor(private fb: UntypedFormBuilder,
    private riskMonitorService: RiskMonitorService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    private router: Router) {
    /**read parametes from router**/
    this.routerSubscription = this.activatedRoute.queryParams.subscribe(params => {
      this.mapPage = params["mapPage"] ? JSON.parse(params["mapPage"]) : false;
      this.viewPage = params["viewPage"] ? JSON.parse(params["viewPage"]) : false;
      this.isParmsLoaded = true;
    });
  }

  ngOnInit(): void {
    if (this.mapPage) {
      this.title = "Map KRI";
    } else if (this.viewPage) {
      this.title = "View KRI";
    }
    if (this.mapPage || this.viewPage) {
      this.kri = this.riskMonitorService.kri;
    }
  }

  public cancel() {
    this.router.navigate(["/side-navbar", "kri"]);
  }

  public viewGrid() {
    this.router.navigate(["/side-navbar", "kri"]);
  }


}
