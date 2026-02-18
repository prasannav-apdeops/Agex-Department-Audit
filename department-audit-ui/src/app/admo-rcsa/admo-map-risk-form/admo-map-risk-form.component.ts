import { Component, HostListener, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';


@Component({
  selector: 'grc-admo-map-risk-form',
  templateUrl: './admo-map-risk-form.component.html',
  styleUrls: ['./admo-map-risk-form.component.scss']
})
export class AdmoMapRiskFormComponent {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public pageSize = 10;
  public maxGridWidth: any;
  public admoRiskAssessmentCreateDetails: any;
  public loading = false;
  public gridDataReduce: any = [];
  public formGroup: FormGroup;
  public isAddResponse = true;
 
  public gridJson: any;
  public gridJsonIndex: any;
  public minGridHeight = "100px";
  public isHideActions = false;
  public RiskClassificationList: any[];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  public isMapFormControl = true;
  @Input() action: any;

  constructor(private fb: FormBuilder,
    private admoService: AdmoRCSAService,
     private activatedRoute: ActivatedRoute,
    private ewsNotificationService: EwsNotificationService) {
    this.activatedRoute.url.subscribe((urlSegments: any) => {
      const pathValue = urlSegments[urlSegments.length - 1].path;
      this.isMapFormControl = pathValue === 'admo-action-tracker-plan' ? false : true;
    });
  }


  ngOnInit(): void {
    this.getScreenSize();
    this.setSelectableSettings();
    console.log('action', this.action.mappingId);
    this.admoRiskAssessmentCreateDetails = this.admoService.admoRiskAssessmentCreateDetails;
    if (this.admoRiskAssessmentCreateDetails) {
      this.loadRiskDetails(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
    }
  }

  public loadRiskDetails(aeRiskAssessmentId: any): void {
    this.loading = true;
    this.admoService.getAllRiskDetails(aeRiskAssessmentId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.loading = false;
          this.gridDataReduce = response.result;
          if (this.action.mappingId) {
            this.admoService.getMappedRisk(this.action.mappingId).subscribe({
              next: (response) => {
                if (response.status === "Success") {
                  this.rowSelection = this.gridDataReduce.filter(x => x.aeRiskDetailId === response.result.aeRiskDetailId);
                  this.selectableSettings.mode = 'single';
                  this.isHideActions = true;
                }
              },
            });
          }

        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.loading = false;
      },
    });
  }

  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }

  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }

  public onFilterChange(event): void {
    this.filters = event;
  }

  public sort: SortDescriptor[] = [{
    field: 'riskId',
    dir: 'desc'
  }];

  public onSortChange(event): void {
    this.sortDescriptor = event;
  }

  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
  }
  public setSelectableSettings(): void {
    this.selectableSettings = {
      checkboxOnly: true,
      mode: 'single',
      enabled: true
    };
  }
  public isResumeAssessment: boolean = true;
  public onSelectedKeysChange(e): void {
    if (this.rowSelection.length > 0 && this.rowSelection.length < 2) {
      this.isResumeAssessment = false;
    } else {
      this.isResumeAssessment = true;
    }
  }
  public MapFormControl(data: any): void {
    this.isResumeAssessment = true;
    let finalJson = {
      aeActionId: this.action?.aeActionId,
      aeRiskAssessmentId: data?.assessmentId,
      aeRiskDetailId: data?.aeRiskDetailId
    };
    this.admoService.createActionPlanMapping(data?.assessmentId, this.action?.aeActionId, finalJson).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal(response.result));
          this.admoService.actionMapDialog.next(false);
          //this.admoService.activityObjectiveRefresh.next(true); 
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.isResumeAssessment = false;
      },
    });

  }


}
