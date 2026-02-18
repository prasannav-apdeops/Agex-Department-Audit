import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { MasterManagementService } from '../../master-management/service/master-management.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { Router } from '@angular/router';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
@Component({
  selector: 'grc-admo-risk-details',
  templateUrl: './admo-risk-details.component.html',
  styleUrls: ['./admo-risk-details.component.scss']
})
export class AdmoRiskDetailsComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public pageSize = 10;
  public maxGridWidth: any;
  public gridDataReduce: any = [];
  public formGroup: FormGroup;
  public isAddResponse = true;
  private editedRowIndex: number;
  public gridJson: any;
  public gridJsonIndex: any;
  public admoRiskAssessmentCreateDetails: any;
  public loading = false;
  public activityList: any;
  public objectiveList: any;
  public riskTypeList: any;
  public minGridHeight = "100px";
  public isHideActions = false;
  public RiskClassificationList: any[];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  constructor(private admoService: AdmoRCSAService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router, private masterService: MasterManagementService
  ) { }

  ngOnInit(): void {
    this.hasWritePermission();
    this.getScreenSize();
    this.admoRiskAssessmentCreateDetails = this.admoService.admoRiskAssessmentCreateDetails;
    this.getAllRisk();
    this.getAllRiskClassification();
    if (this.admoRiskAssessmentCreateDetails) {
      this.getRiskDetails(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
      this.getActivityById(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
      this.getObjectiveById(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
      this.isHideActions = this.admoRiskAssessmentCreateDetails?.iaInherentSubmitFlag === 'N' ? true : false;
    }
    this.admoService.activityObjectiveRefresh.subscribe((res) => {
      if (res) {
        if (res.name === 'ACTIVITY' && res.state === 'SUCCESS') {
          this.getActivityById(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        } else if (res.name === 'OBJECTIVE' && res.state === 'SUCCESS') {
          this.getObjectiveById(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        }
        this.admoService.activityObjectiveRefresh.next(false);
      }
    })
  }

    public hasWriteAccess: boolean = false;
    public hasWritePermission() {
      let roles = ["ADMO_ROLE_PRA_W_ERM"];
      this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
    }

  public getActivityById(aeRiskAssessmentId: any): void {
    this.admoService.getFindAllActivity(aeRiskAssessmentId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.activityList = response.result;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }

  public getAllRisk() {
    this.masterService.getAllRisks().subscribe(
      res => {
        this.riskTypeList = res.result.filter((flag: any) => flag.activeFlag === 'Y');
      },
      err => {
        this.loading = false;
      },
    );
  }

  public getObjectiveById(aeRiskAssessmentId: any): void {
    this.admoService.getFindAllObjective(aeRiskAssessmentId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.objectiveList = response.result;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }


  createFormGroup = (dataItem: any) => new FormGroup({
    createdDate: new FormControl(dataItem.createdDate),
    modifiedDate: new FormControl(dataItem.modifiedDate),
    aeRiskDetailId: new FormControl(dataItem.aeRiskDetailId),
    aeRiskId: new FormControl(dataItem.aeRiskId),
    aeActivity: new FormControl(dataItem.aeActivity, Validators.required),
    aeObjective: new FormControl(dataItem.aeObjective, Validators.required),
    riskScenarioTitle: new FormControl(dataItem.riskScenarioTitle, Validators.required),
    riskDescription: new FormControl(dataItem.riskDescription, Validators.required),
    rootCause: new FormControl(dataItem.rootCause, Validators.required),
    consequences: new FormControl(dataItem.consequences, Validators.required),
    riskType: new FormControl(dataItem.riskType, Validators.required),
    riskOwner: new FormControl(dataItem.riskOwner, Validators.required),
    activeFlag: new FormControl(dataItem.activeFlag),
    deleteFlag: new FormControl(dataItem.deleteFlag),
    aeRiskSubmitFlag: new FormControl(dataItem.aeRiskSubmitFlag),
    aeRiskSaveFlag: new FormControl(dataItem.aeRiskSaveFlag),
    status: new FormControl(dataItem.status),
    reason: new FormControl(dataItem.reason),
    createdAt: new FormControl(dataItem.createdAt),
    createdBy: new FormControl(dataItem.createdBy),
    modifiedAt: new FormControl(dataItem.modifiedAt),
    modifiedBy: new FormControl(dataItem.modifiedBy),
    aeRemarks: new FormControl(dataItem.aeRemarks),
    aeAttachmentLink: new FormControl(dataItem.aeAttachmentLink,
      // [
      //   Validators.pattern(/^(https?:\/\/)?(www\.)?[a-zA-Z0-9\.\-]+\.[a-zA-Z]{2,5}(\.[a-zA-Z]{2,5})?(\/.*)?$/)
      // ]
    ),
    aeActivityId: new FormControl(dataItem.aeActivityId),
    aeObjectiveId: new FormControl(dataItem.aeObjectiveId),
    riskClassification : new FormControl(dataItem.riskClassification, Validators.required),
});

 
  private updateBaseJson(riskDetails: any, filter: any): any {
    return {
      createdDate: filter?.createdDate,
      modifiedDate: filter?.modifiedDate,
      aeRiskDetailId: filter?.aeRiskDetailId,
      aeRiskId: filter?.aeRiskId,
      aeActivity: filter?.aeActivity,
      aeObjective: filter?.aeObjective,
      riskScenarioTitle: filter?.riskScenarioTitle,
      riskDescription: filter?.riskDescription,
      rootCause: filter?.rootCause,
      consequences: filter?.consequences,
      riskType: filter?.riskType,
      riskOwner: filter?.riskOwner,
      activeFlag: filter?.activeFlag,
      deleteFlag: filter?.deleteFlag,
      aeRiskSubmitFlag: filter?.aeRiskSubmitFlag,
      aeRiskSaveFlag: filter?.aeRiskSaveFlag,
      status: filter?.status,
      reason: filter?.reason,
      createdAt: filter?.createdAt,
      createdBy: filter?.createdBy,
      modifiedAt: filter?.modifiedAt,
      modifiedBy: filter?.modifiedBy,
      aeAttachmentLink: riskDetails?.aeAttachmentLink,
      riskClassification: riskDetails?.riskClassification,
      aeRemarks: riskDetails?.aeRemarks,
      aeActivityId: this.aeActivityId == null ? filter?.aeActivityId : this.aeActivityId,
      aeObjectiveId: this.aeObjectiveId == null ? filter?.aeObjectiveId : this.aeObjectiveId,
    };
  }

  tableFormLoad(): void {
    this.formGroup = this.createFormGroup({
      aeRiskDetailId: null,
      aeActivity: null,
      aeObjective: null,
      riskScenarioTitle: null,
      riskDescription: null,
      rootCause: null,
      consequences: null,
      riskType: null,
      riskOwner: null,
      aeRemarks:null,
      aeAttachmentLink: null,
      riskClassification: null,
    });
  }

  backPage(): void {
    this.router.navigate(["/side-navbar", "admo-perform-risk-assessment"]);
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


  public editHandler({ sender, rowIndex, dataItem }) {
    console
    this.closeEditor(sender);
    this.formGroup = this.createFormGroup(dataItem);
    this.editedRowIndex = rowIndex;
    sender.editRow(rowIndex, this.formGroup);
  }
  public cancelHandler({ sender, rowIndex }) {
    this.closeEditor(sender, rowIndex);
  }

  public addHandler({ sender }) {
    this.closeEditor(sender);
    this.tableFormLoad();
    sender.addRow(this.formGroup);
    this.isAddResponse = false;
  }

  private closeEditor(grid, rowIndex = this.editedRowIndex) {
    this.gridJson = grid;
    this.gridJsonIndex = rowIndex;
    grid?.closeRow(rowIndex);
    this.editedRowIndex = undefined;
    this.formGroup = undefined;
  }

  public removeHandler({ rowIndex, dataItem }): void {
    this.getControlDelete(dataItem);
    this.gridDataReduce.splice(rowIndex, 1);
  }

  public saveHandler({ sender, rowIndex, formGroup, isNew }): void {
    const item = formGroup.value;
    if (isNew) {
      this.gridDataReduce?.push(item);
      this.saveRiskNew(item);

    } else {
      this.gridDataReduce[rowIndex] = item;
      this.saveRiskNew(item);
    }
    sender.closeRow(rowIndex);
  }

  public saveRiskNew(riskDetails): void {
    this.loading = true;
    let filter = this.gridDataReduce?.find((o: any) => o.aeRiskDetailId == riskDetails.aeRiskDetailId);
    let baseJson = this.updateBaseJson(riskDetails, filter);
    if (riskDetails.aeRiskId) {
      this.updateRiskDetail(baseJson);
    } else {
      this.createRiskDetail(riskDetails);
    }
  }


  public getControlDelete(riskDetails: any): void {
    let filter = this.gridDataReduce?.find((o: any) => o.aeRiskDetailId == riskDetails.aeRiskDetailId);
    let baseJson = {
      aeRiskDetailId: filter?.aeRiskDetailId,
      aeActivityId: filter?.aeActivityId,
      aeObjectiveId: filter.aeObjectiveId,
    }
    this.admoService.deleteRiskDetail(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, baseJson).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.riskDetail.removed'));
          this.getRiskDetails(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }

  private updateRiskDetail(json: any): void {
    this.admoService.updateRiskNew(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, json).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.riskDetail.update'));
          this.getRiskDetails(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }

  private createRiskDetail(riskDetails: any): void {
    let finalJson = {
      aeActivity: riskDetails.aeActivity,
      aeObjective: riskDetails.aeObjective,
      riskScenarioTitle: riskDetails.riskScenarioTitle,
      riskDescription: riskDetails.riskDescription,
      rootCause: riskDetails.rootCause,
      consequences: riskDetails.consequences,
      riskType: riskDetails.riskType,
      riskOwner: riskDetails.riskOwner,
      aeRemarks:riskDetails.aeRemarks,
      aeAttachmentLink: riskDetails.aeAttachmentLink,
      riskClassification: riskDetails.riskClassification,
      aeActivityId: this.aeActivityId,
      aeObjectiveId: this.aeObjectiveId,
    };
    this.admoService.createRiskDetail(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, finalJson).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.riskDetail.create'));
          this.getRiskDetails(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }

  public getRiskDetails(aeRiskAssessmentId: any): void {
    this.loading = true;
    this.admoService.getAllRiskDetails(aeRiskAssessmentId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.loading = false;
          this.gridDataReduce = response.result;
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


  public aeObjectiveId: any;
  public aeActivityId: any;
  public activityChange(event: any): void {
    this.aeActivityId = null;
    this.aeActivityId = this.activityList.find((item: any) => item.description === event)?.aeActivityId;
  }

  public objectiveChange(event: any): void {
    this.aeObjectiveId = null;
    this.aeObjectiveId = this.objectiveList.find((item: any) => item.description === event)?.aeObjectiveId;
  }

   public getAllRiskClassification() {
    this.masterService.getAllRiskClassification().subscribe(
      res => {
        this.RiskClassificationList = res.result;
      }
    );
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

 
}
