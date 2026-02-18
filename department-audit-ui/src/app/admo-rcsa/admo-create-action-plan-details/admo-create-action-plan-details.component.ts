import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { Router } from '@angular/router';
import { CompositeFilterDescriptor, SortDescriptor, process } from '@progress/kendo-data-query';
import { GridComponent, } from '@progress/kendo-angular-grid';
import { ExcelExportOptions, ExportExcelService } from 'src/app/export-excel/export-excel.service';
import { DatePipe } from '@angular/common';
import { UtilityFileService } from '../utils/utility-file.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';


@Component({
  selector: 'grc-admo-create-action-plan-details',
  templateUrl: './admo-create-action-plan-details.component.html',
  styleUrls: ['./admo-create-action-plan-details.component.scss'],
  providers: [DatePipe]

})
export class AdmoCreateActionPlanDetailsComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  public pageSize = 10;
  public maxGridWidth: any;
  public gridDataReduce: any = [];
  public isExportDisable = false
  public gridHistory: any = [];
  public formGroup: FormGroup;
  public isAddResponse = true;
  private editedRowIndex: number;
  public gridJson: any;
  public gridJsonIndex: any;
  public admoRiskAssessmentCreateDetails: any;
  public loading = false;
  public partiesRespList: any = [];
  public statusList: any = [
    { id: 'In Progress', name: 'In Progress' },
    { id: 'Open', name: 'Open' },
    { id: 'Closed', name: 'Closed' },
    { id: 'Delayed', name: 'Delayed' },
    { id: 'On hold', name: 'On hold' }
  ];
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public dialogBoxTitle: string;
  public isMapFormControl = false;
  public actionDetails: any;
  public dialogBoxheading: any;
  public showHistoryDialog = false;
  public btnDisable = false;
  public profileName: any = sessionStorage.getItem("username");
  public dateTime: any;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];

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
    auditableEntity: new FormControl(this.admoRiskAssessmentCreateDetails?.auditableEntity),
  });

  constructor(private admoService: AdmoRCSAService,
    private ewsNotificationService: EwsNotificationService,
    private datePipe: DatePipe,
    private router: Router, private exportExcelService: ExportExcelService,
    private utilityFile: UtilityFileService,
  ) { }

  public hasWriteAccess: boolean = false;
  public hasWritePermission() {
    let roles = ["ADMO_ROLE_CAP_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public disableDates = (date: Date): boolean => {
    const day = date.getDay();
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to midnight

    return day === 0 || day === 6 || date < today;
  };


  ngOnInit(): void {
    // Initialize component
    this.hasWritePermission();
    this.getScreenSize();
    this.admoRiskAssessmentCreateDetails = this.admoService.admoRiskAssessmentCreateDetails;
    console.log(this.admoRiskAssessmentCreateDetails);
    if (this.admoRiskAssessmentCreateDetails) {
      this.isMapFormControl = false;
      this.getFindAllActionplan(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
    }
    this.getAllUsers();
    this.admoService.actionMapDialog.subscribe((value) => {
      this.isMapFormControl = value;
      this.getFindAllActionplan(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
    });
    this.dateTime = this.datePipe.transform(Date.now(), 'dd-MM-yyyy HH:mm:ss');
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
      auditableEntity: this.admoRiskAssessmentCreateDetails?.auditableEntity,
      actionPlan: null,
      partiesResp: null,
      status: null,
      timeline: null,
    });
    this.submitBtn = false;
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
    let baseJson = this.updateBaseJson(filter);
    if (actionPlanDetails.aeActionId) {
      this.updateActionPlan(baseJson);
    } else {
      this.createActivity(actionPlanDetails);
    }
  }

  private updateBaseJson(filter: any): any {
    const userId = this.partiesRespList.find(u => u.userName === filter?.partiesResp)?.userId;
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
      partiesRespUserId: userId
    };
  }

  public getControlDelete(aeActivityDetails: any): void {
    let filter = this.gridDataReduce?.find((o: any) => o.aeActionId == aeActivityDetails.aeActionId);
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
    this.admoService.updateActionPlan(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, json).subscribe({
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
    const userId = this.partiesRespList.find(u => u.userName === actionPlanDetails?.partiesResp)?.userId;
    let finalJson = {
      aeActionPlanUniqueId: actionPlanDetails?.aeActionPlanUniqueId,
      actionPlan: actionPlanDetails?.actionPlan,
      partiesResp: actionPlanDetails?.partiesResp,
      status: actionPlanDetails?.status,
      timeline: actionPlanDetails?.timeline,
      remarks: actionPlanDetails?.remarks,
      partiesRespUserId: userId
    };
    this.admoService.createActionPlanNew(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, finalJson).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.action.plan.create'));
          this.getFindAllActionplan(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
          this.btnDisable = false;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }

  public submitBtn = false;
  public getFindAllActionplan(aeRiskAssessmentId: any): void {
    this.loading = true;
    this.admoService.getFindAllActionplan(aeRiskAssessmentId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.loading = false;
          this.gridDataReduce = response.result;
          this.isExportDisable = this.gridDataReduce.length ? false : true;
          const hasNullAge = this.gridDataReduce.every(obj => obj.mappingId != null);
          if (hasNullAge) {
            this.submitBtn = true;
          }
          const hasSubmit = this.gridDataReduce.every(obj => obj.submitFlag == 'Y');
          if (hasSubmit) {
            this.submitBtn = false;
            this.btnDisable = true;
          }
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.loading = false;
      },
    });
  }


  public submitActionPlan(): void {
    this.btnDisable = true;
    let finalJson = {
      aeRiskAssessmentId: this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId,
    };
    this.admoService.submitActionPlan(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, finalJson).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.action.plan.submitted'));
          this.router.navigate(["/side-navbar", "admo-create-action-plan"]);
        } else {
          this.btnDisable = false;
        }
      },
      error: (err) => {
        this.btnDisable = false;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });

  }

  backPage(): void {
    this.router.navigate(["/side-navbar", "admo-create-risk-assessment"]);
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
  public cancelMapRisk(): void {
    this.isMapFormControl = false;
  }


  public MapFormControl(riskAssessmentId: any): void {
    this.admoService.inherentRiskCreateDetails.next(riskAssessmentId);
    this.actionDetails = riskAssessmentId;
    this.isMapFormControl = true;
    this.dialogBoxTitle = this.ewsNotificationService.getTranslatedMessageSplit(
      `admo.map.action.plan`,
      riskAssessmentId.aeActionPlanUniqueId
    );
  }

  public actionHistory(dataItem: any): void {
    this.showHistoryDialog = true;
    this.loading = true;
    this.dialogBoxheading = "History logs: " + dataItem.aeActionPlanUniqueId;
    this.gridHistory = [];
    this.admoService.getActionHistory(dataItem.aeRiskAssessmentId, dataItem.aeActionId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.loading = false;
          this.gridHistory = response.result;
          this.gridHistory = (response.result || []).sort(
            (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        } else {
          this.gridHistory = [];
        }
      },
      error: (err) => {
        this.loading = false;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }
  public closeHistoryDialog(): void {
    this.showHistoryDialog = false;
  }

  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }

  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      this.exportExcel();
    }
  }

  public async exportExcel(dataToExport?: any[]): Promise<void> {
    const exportData = dataToExport ?? this.processData();
    const options: ExcelExportOptions = {
      data: exportData,
      fileName: 'Action Plan List.xlsx',
      worksheetName: 'Action Plan',
      title: 'Action Plan  List',
      profileName: this.profileName,
      dateTime: this.dateTime,
      columns: [
        { key: 'aeActionPlanUniqueId', width: 15 },
        { key: 'auditableEntity', width: 25 },
        { key: 'actionPlan,', width: 25 },
        { key: 'partiesResp', width: 25 },
        { key: 'status', width: 25 },
        { key: 'timeline', width: 25 },
      ],
      headers: ['Action Plan ID', 'Auditable Entity', 'Action Plan', 'Parties Responsible', 'Status', 'Timeline'
      ],
      dataMapper: (item) => [item.aeActionPlanUniqueId, item.auditableEntity, item.actionPlan,
      item.partiesResp, item.status,
      this.exportExcelService.formatModifiedDate(item.timeline),
      ],
    };
    await this.exportExcelService.exportExcel(options);
  }

  private processData(): any[] {
    return process(this.gridDataReduce, {
      filter: this.filters,
      sort: this.sortDescriptor
    }).data;
  }

  public get headerImageUrl(): string {
    return this.exportExcelService.headerImageUrl();
  }
}
