import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-admo-action-tracker-plans',
  templateUrl: './admo-action-tracker-plans.component.html',
  styleUrls: ['./admo-action-tracker-plans.component.scss']
})
export class AdmoActionTrackerPlansComponent implements OnInit {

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
  public minGridHeight = "100px";
  public partiesRespList: any = [];
  public statusList: any = [
    { id: 'In Progress', name: 'In Progress' },
    { id: 'Open', name: 'Open' },
    { id: 'Closed', name: 'Closed' },
    { id: 'Delayed', name: 'Delayed' },
    { id: 'On hold', name: 'On hold' }
  ];
  public isActionButtons = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  createFormGroup = (dataItem: any) => new FormGroup({
    createdDate: new FormControl(dataItem?.createdDate,),
    modifiedDate: new FormControl(dataItem?.modifiedDate,),
    aeActionId: new FormControl(dataItem?.aeActionId,),
    aeActionPlanUniqueId: new FormControl(dataItem?.aeActionPlanUniqueId,),
    actionPlan: new FormControl(dataItem?.actionPlan, Validators.required),
    partiesResp: new FormControl(dataItem?.partiesResp, Validators.required),
    status: new FormControl(dataItem?.status, Validators.required),
    timeline: new FormControl(dataItem?.timeline ? new Date(dataItem.timeline) : null,
      Validators.required),
    remarks: new FormControl(dataItem?.remarks),
    activeFlag: new FormControl(dataItem?.activeFlag),
    deleteFlag: new FormControl(dataItem?.deleteFlag),
    aeActionplanFlag: new FormControl(dataItem?.aeActionplanFlag),
    createdAt: new FormControl(dataItem?.createdAt),
    createdBy: new FormControl(dataItem?.createdBy),
    modifiedAt: new FormControl(dataItem?.modifiedAt),
    modifiedBy: new FormControl(dataItem?.modifiedBy),
    aeRiskSaveFlag: new FormControl(dataItem?.aeRiskSaveFlag),
  });

  constructor(private admoService: AdmoRCSAService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router,

  ) {

  }

  public disableDates = (date: Date): boolean => {
    const day = date.getDay();
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to midnight

    return day === 0 || day === 6 || date < today;
  };

  public hasWriteAccess: boolean = false;
  public hasWritePermission() {
    let roles = ["ADMO_ROLE_APT_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  ngOnInit(): void {
    // Initialize component
    this.hasWritePermission();
    this.getScreenSize();
    this.admoRiskAssessmentCreateDetails = this.admoService.admoRiskAssessmentCreateDetails;
    console.log(this.admoRiskAssessmentCreateDetails);
    if (this.admoRiskAssessmentCreateDetails) {
      this.getFindAllActionplan(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
    }
    this.getAllUsers();
  }



  public getAllUsers(): void {
    this.admoService.getAllUsers().subscribe({
      next: (response) => {
        if (response.status === "Success") {
          let users = response.result;
          this.partiesRespList = this.transformAndFilterUsers(users);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }
  private transformAndFilterUsers(users: any[]): any[] {
    return users
      .map(user => {
        user.accountActive = user.accountActive === 'Y';  // Transform accountActive
        user.userName = `${user.userFirstName} ${user.userLastName}`;  // Combine name
        return user;
      })
      .filter(user => user.accountActive);
    // Filter only active users

  }
  // Add any additional methods or properties needed for the component

  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }


  public addHandler({ sender }) {
    this.closeEditor(sender);
    this.tableFormLoad();
    sender.addRow(this.formGroup);
    this.isAddResponse = false;
  }

  tableFormLoad(): void {
    this.formGroup = this.createFormGroup({
      aeActionPlanUniqueId: null,
      actionPlan: null,
      partiesResp: null,
      status: null,
      timeline: null,
      remarks: null,
    });
  }

  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }


  public editHandler({ sender, rowIndex, dataItem }) {
    console
    this.closeEditor(sender);
    this.formGroup = this.createFormGroup(dataItem);
    this.editedRowIndex = rowIndex;
    sender.editRow(rowIndex, this.formGroup);
    console.log(this.formGroup);
  }
  public cancelHandler({ sender, rowIndex }) {
    this.closeEditor(sender, rowIndex);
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
      this.saveControlNew(item);

    } else {
      this.gridDataReduce[rowIndex] = item;
      this.saveControlNew(item);
    }
    sender.closeRow(rowIndex);
  }

  public saveControlNew(actionPlanDetails: any): void {
    this.loading = true;
    let filter = this.gridDataReduce?.find((o: any) => o.aeActionId == actionPlanDetails.aeActionId);
    let baseJson = this.updateBaseJson(actionPlanDetails, filter);
    if (actionPlanDetails.aeActionId) {
      this.updateActionPlan(baseJson);
    } else {
      this.createActivity(actionPlanDetails);
    }
  }

  private updateBaseJson(actionPlanDetails: any, filter: any): any {
    return {
      aeActionId: filter?.aeActionId,
      aeActionPlanUniqueId: filter?.aeActionPlanUniqueId,
      actionPlan: filter?.actionPlan,
      partiesResp: filter?.partiesResp,
      status: filter?.status,
      timeline: filter?.timeline,
      remarks: filter?.remarks,
      aeActionplanFlag: filter?.aeActionplanFlag,
      aeRiskSaveFlag: filter?.aeRiskSaveFlag,
    };
  }

  public submitActionPlan(): void {
    let json = {
      aeRiskAssessmentId: this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId,
    }
    //this.submitBtbDisable = true;
    this.admoService.actionPlanTrackerSubmit(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, json).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.router.navigate(["/side-navbar", "admo-action-plan-tracker"]);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        //this.submitBtbDisable = false;
      },
    });
  }

  public getControlDelete(aeActivityDetails: any): void {
    let filter = this.gridDataReduce?.find((o: any) => o.aeActivityId == aeActivityDetails.aeActivityId);
    this.admoService.deleteActionPlan(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, filter).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.action.plan.removed'));
          this.getFindAllActionplan(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }
  private updateActionPlan(json: any): void {
    console.log('json', json)
    this.admoService.updateActionPlanTracker(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, json).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.action.plan.updated'));
          this.getFindAllActionplan(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }

  private createActivity(actionPlanDetails: any): void {
    let finalJson = {
      aeActionPlanUniqueId: actionPlanDetails?.aeActionPlanUniqueId,
      actionPlan: actionPlanDetails?.actionPlan,
      partiesResp: actionPlanDetails?.partiesResp,
      status: actionPlanDetails?.status,
      timeline: actionPlanDetails?.timeline,
      remarks: actionPlanDetails?.remarks
    };
    this.admoService.createActionPlanNew(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, finalJson).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.action.plan.create'));
          this.getFindAllActionplan(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }


  public getFindAllActionplan(aeRiskAssessmentId: any): void {
    this.loading = true;
    this.admoService.getFindAllActionplan(aeRiskAssessmentId).subscribe({
      next: (response) => {
        console.log(response);
        if (response.status === "Success") {
          this.loading = false;
          this.gridDataReduce = response.result;
          console.log(this.gridDataReduce);
          console.log(this.allFlagsYes);
          this.isActionButtons = this.allFlagsYes
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.loading = false;
      },
    });
  }

  backPage(): void {
    this.router.navigate(["/side-navbar", "admo-action-plan-tracker"]);
  }

  get allFlagsYes(): boolean {
    return this.gridDataReduce.length > 0 && this.gridDataReduce.every((item: any) => item.submitFlag === 'Y');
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
  public showHistoryDialog = false;
  public isHistoryLoading = false;
  public dialogBoxheading: string;
  public gridHistory: any = [];

  public actionHistory(dataItem: any): void {
    this.showHistoryDialog = true;
    this.isHistoryLoading = true;
    this.dialogBoxheading = "History logs: " + dataItem.aeActionPlanUniqueId;
    this.gridHistory = [];
    this.admoService.getActionHistory(dataItem.aeRiskAssessmentId, dataItem.aeActionId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.isHistoryLoading = false;
          this.gridHistory = response.result;
          this.gridHistory = (response.result || []).sort(
            (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        } else {
          this.gridHistory = [];
          this.isHistoryLoading = false;
        }
      },
      error: (err) => {
        this.isHistoryLoading = false;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    }
    );
  }

  public closeHistoryDialog(): void {
    this.showHistoryDialog = false;
  }

  public dialogBoxTitle: string;
  public isMapFormControl = false;
  public actionDetails: any;

  public MapFormControl(riskAssessmentId: any): void {
    this.admoService.inherentRiskCreateDetails.next(riskAssessmentId);
    this.actionDetails = riskAssessmentId;
    this.isMapFormControl = true;
    this.dialogBoxTitle = this.ewsNotificationService.getTranslatedMessageSplit(
      `admo.map.action.plan`,
      riskAssessmentId.aeActionPlanUniqueId
    );
  }
  public cancelMapRisk(): void {
    this.isMapFormControl = false;
  }

}
