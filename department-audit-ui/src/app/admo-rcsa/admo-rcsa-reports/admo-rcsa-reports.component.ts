import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { UtilityFileService } from '../utils/utility-file.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { GridComponent } from '@progress/kendo-angular-grid';
import { CompositeFilterDescriptor, SortDescriptor, process } from '@progress/kendo-data-query';
import { ExcelExportOptions, ExportExcelService } from 'src/app/export-excel/export-excel.service';
import { DatePipe } from '@angular/common';


@Component({
  selector: 'grc-admo-rcsa-reports',
  templateUrl: './admo-rcsa-reports.component.html',
  styleUrls: ['./admo-rcsa-reports.component.scss'],
  providers: [DatePipe]

})
export class AdmoRcsaReportsComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public searchForm: FormGroup;
  public reportList: any = [
    { reportName: "AE Assessment Pending for Approval", reportDesc: "AE Assessment Pending for Approval" },
    //{ reportName: "Pending Action Plan", reportDesc: "Pending Action Plan" },
    { reportName: "Risk Register", reportDesc: "Risk Register" },
  ];
  public financialYearList: string[] = this.generateFinancialYearList(2000, 2035);
  public auditableEntityDetails: any[] = [];
  public riskTypeList: any[] = [];
  public loading: boolean = false
  public businessOwner: any;
  public reportDetails: any;
  public iaManagerList: any;
  public isShowReport: boolean = false;
  public isLoading: boolean = false;
  public isAllFields = true;
  public reportTitle: string;
  public aeAssessmentPending = [
    { field: 'aeRiskUniqueId', title: 'admo.risk.assessment.AE.risk.assessment.ID', width: 200, visible: true },
    { field: 'financialYear', title: 'admo.risk.assessment.finalcial.year', width: 150, visible: true },
    { field: 'auditableEntityString', title: 'admo.master.management.auditable.entity.string', width: 250, visible: true },
    { field: 'auditableEntity', title: 'admo.master.management.auditable.entity', width: 250, visible: true },
    { field: 'auditableEntityUniqueId', title: 'admo.master.management.auditable.entity.id', width: 250, visible: true },
    { field: 'businessOwner', title: 'admo.risk.assessment.business.owner', width: 250, visible: true },
    { field: 'iaManager', title: 'admo.risk.assessment.ia.manager', width: 200, visible: true },
    // { field: 'totalAverageInherentRating', title: 'admo.summary.average.inherent.risk.rating', width: 250, visible: true },
    // { field: 'totalAverageResidualRating', title: 'admo.summary.average.residual.risk.management', width: 250, visible: true },
    { field: 'status', title: 'admo.risk.assessment.status', width: 250, visible: true },
  ];

  public actionPlanDetails = [
    { field: 'aeRiskUniqueId', title: 'admo.risk.assessment.AE.risk.assessment.ID', width: 200, visible: true },
    { field: 'aeRiskId', title: 'admo.master.management.RiskId', width: 200, visible: true },
    { field: 'aeActionPlanUniqueId', title: 'admo.risk.assessment.action.plan.id', width: 250, visible: true },
    { field: 'auditRecommendation', title: 'admo.residual.risk.audit.recommendation', width: 250, visible: true },
    { field: 'actionPlan', title: 'admo.risk.assessment.action.plan', width: 250, visible: true },
    { field: 'status', title: 'admo.risk.assessment.status', width: 250, visible: true },
    { field: 'partiesResp', title: 'admo.risk.assessment.action.parties.responsible', width: 250, visible: true },
    { field: 'timeline', title: 'admo.risk.assessment.action.timeline', width: 250, visible: true },
    { field: 'remarks', title: 'master.common.remarks', width: 250, visible: true },
  ];

  public riskDetails = [
    { field: 'aeRiskUniqueId', title: 'admo.risk.assessment.AE.risk.assessment.ID', width: 180, visible: true },
    { field: 'aeRiskId', title: 'admo.master.management.RiskId', width: 180, visible: true },
    { field: 'auditableEntity', title: 'admo.master.management.auditable.entity', width: 180, visible: true },
    { field: 'aeActivity', title: 'admo.risk.assessment.activity', width: 250, visible: true },
    { field: 'aeObjective', title: 'admo.risk.assessment.objective', width: 250, visible: true },
    { field: 'riskScenarioTitle', title: 'admo.risk.assessment.riskScenarioTitle', width: 250, visible: true },
    { field: 'riskDescription', title: 'admo.risk.assessment.riskDescriptionStatement', width: 250, visible: true },
    { field: 'riskClassification', title: 'admo.risk.classification', width: 250, visible: true },
    { field: 'rootCause', title: 'admo.risk.assessment.rootcause', width: 250, visible: true },
    { field: 'consequences', title: 'admo.risk.assessment.consequences', width: 250, visible: true },
    { field: 'riskType', title: 'admo.master.management.Risk.category', width: 250, visible: true },
    { field: 'riskOwner', title: 'Risk Owner', width: 250, visible: true },
    { field: 'likelihoodScore', title: 'admo.risk.assessment.inherent.risk.likelihood', width: 250, visible: true },
    { field: 'likelihoodRating', title: 'admo.risk.assessment.inherent.risk.likelihood.rating', width: 250, visible: true },
    { field: 'impactScore', title: 'admo.risk.assessment.inherent.risk.impact', width: 250, visible: true },
    { field: 'impactRating', title: 'admo.risk.assessment.inherent.risk.impact.rating', width: 250, visible: true },
    { field: 'inherentRiskRating', title: 'admo.risk.assessment.inherent.risk.rating', width: 250, visible: true },
    { field: 'existingControl', title: 'admo.residual.risk.existing.controls', width: 250, visible: true },
    { field: 'supportDocumentLink', title: 'admo.risk.details.risk.supporting.document.link', width: 250, visible: true },
    { field: 'feedbackonControl', title: 'admo.risk.details.risk.feedback.control', width: 250, visible: true },
    { field: 'expectedControls', title: 'admo.residual.risk.standard.controls', width: 250, visible: true },
    { field: 'controlType', title: 'admo.master.management.controlType', width: 250, visible: true },
    { field: 'evaluationOfCurrentControls', title: 'admo.residual.risk.evaluation.controls', width: 250, visible: true },
    { field: 'controlRating', title: 'admo.residual.risk.control.rating', width: 250, visible: true },
    { field: 'residualRiskRating', title: 'admo.residual.risk.rating', width: 250, visible: true },
    { field: 'residualRiskMgmt', title: 'admo.residual.risk.management', width: 250, visible: true },
    { field: 'auditRecommendation', title: 'admo.residual.risk.audit.recommendation', width: 250, visible: true },
  ];
  public skip = 0;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public pageSize = 10;
  public isExportDisable = true;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public profileName: any = sessionStorage.getItem("username");
  public dateTime = this.datePipe.transform(Date.now(), 'dd-MM-yyyy HH:mm:ss');
  public pdfFileName: string;
  public pdfHeaderTitle: string;
  public allActiveUsers: any[] = []; // <-- Add this line to store the original list
  public showRiskType: boolean = false;
  constructor(
    private ewsNotificationService: EwsNotificationService,
    private admoRCSAService: AdmoRCSAService,
    private fb: FormBuilder,
    private utilityFile: UtilityFileService,
    private exportExcelService: ExportExcelService,
    private datePipe: DatePipe,

  ) { }

  ngOnInit(): void {
    this.getScreenSize();
    this.auitableEntityGetAll();
    this.getAllRisk();
    this.getAllUsers();
    this.loadReportForm();
  }


  public loadReportForm(): void {
    this.searchForm = this.fb.group({
      financialYear: [null],
      auditableEntity: [null],
      riskType: [null],
      iaManager: [null],
      businessOwner: [null],
      reportName: [null],
    });
    this.enableDisableFields();
  }
  public generateFinancialYearList(startYear: number, endYear: number): string[] {
    const years = Array.from({ length: endYear - startYear + 1 }, (_, i) => (startYear + i).toString());
    return ['All', ...years];
  }

  public getAllRisk() {
    this.admoRCSAService.getAllRisks().subscribe(
      res => {
        this.riskTypeList = res.result;
        this.riskTypeList.unshift({ riskCategoryName: 'All' });
        ;
      },
      err => {
        this.loading = false;
      },
    );
  }

  public getAllUsers(): void {
    this.admoRCSAService.getAllUsers().subscribe({
      next: (response) => {
        if (response.status === "Success") {
          let users = response.result;
          const activeUsers = this.transformAndFilterUsers(users);
          this.allActiveUsers = [...activeUsers]; // <-- Store original list
          activeUsers.unshift({ userName: 'All', accountActive: true });
          this.iaManagerList = [...activeUsers];
          this.businessOwner = [...activeUsers];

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


  public auitableEntityGetAll(): void {
    this.auditableEntityDetails = [];
    this.admoRCSAService.getAllOrgMapping().subscribe({
      next: (response) => {
        this.auditableEntityDetails = response.result;
        this.auditableEntityDetails.unshift({ auditableEntity: 'All' });
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }

  public reportsValueChange(): void {
    this.isAllFields = false;
    this.searchForm.enable();
    this.isShowReport = false;
    this.isExportDisable = true;
    this.reportDetails = [];
    if (this.searchForm.value.reportName == 'Risk Register') {
      this.showRiskType = true;
      this.exportBtn = [{ text: 'Excel', icon: 'excel' }];
    } else {
      this.showRiskType = false;
    }
  }
  private buildReportPayload(formValues: any): any {
    // Convert 'All' values to null for all fields
    const payload = { ...formValues };
    Object.keys(payload).forEach(key => {
      if (payload[key] === 'All') {
        payload[key] = null;
      }
    });
    // Handle businessOwner and iaManager as objects
    payload.businessOwner = payload.businessOwner?.userName === 'All' ? null : payload.businessOwner?.userName || null;
    payload.iaManager = payload.iaManager?.userName === 'All' ? null : payload.iaManager?.userName || null;
    return payload;
  }
  public currentColumns = [];

  get visibleColumns() {
    return this.currentColumns.filter(col => col.visible);
  }

  public searchRcsaForm(): void {
    this.reportDetails = [];
    if (this.searchForm.valid) {
      const { reportName, ...rest } = this.searchForm.value;
      if (this.searchForm.value.reportName !== 'Risk Register') {
        delete rest.riskType;
      }


      const payload = this.buildReportPayload(rest);
      this.isLoading = true;

      const reportServiceMap: { [key: string]: (payload: any) => any } = {
        'Pending Action Plan': this.admoRCSAService.getRCSAReportActionPlan.bind(this.admoRCSAService),
        'AE Assessment Pending for Approval': this.admoRCSAService.getRCSAReportsAssessment.bind(this.admoRCSAService),
        'Risk Register': this.admoRCSAService.getRCSAReportRiskDetails.bind(this.admoRCSAService),
      };
      this.reportTitle = reportName === 'Pending Action Plan'
        ? this.ewsNotificationService.getLangVal('admo.pending.action.plan')
        : reportName === 'AE Assessment Pending for Approval'
          ? this.ewsNotificationService.getLangVal('admo.ae.assessment.pending.approval')
          : this.ewsNotificationService.getLangVal('itrisk.management.risk.register.title');
      const reportService = reportServiceMap[reportName];
      if (reportService) {
        reportService(payload).subscribe({
          next: (response: any) => {
            this.reportDetails = response.result;
            this.isShowReport = true;
            this.isLoading = false;
            // Set columns after response
            this.isExportDisable = this.reportDetails.length === 0;
            if (response.status === "Success") {
              if (this.reportDetails.length === 0) {
                this.isShowReport = false;
                this.ewsNotificationService.showErrorNotification(
                  this.ewsNotificationService.getLangVal('admo.norecordsfound')
                );
              } else {
                if (reportName === 'Pending Action Plan') {
                  this.currentColumns = this.actionPlanDetails;
                  this.pdfFileName = 'Pending_Action_Plan.pdf';
                  this.pdfHeaderTitle = 'admo.pending.action.plan';
                } else if (reportName === 'AE Assessment Pending for Approval') {
                  this.currentColumns = this.aeAssessmentPending;
                  this.pdfFileName = 'AE Assessment Pending for Approval.pdf';
                  this.pdfHeaderTitle = 'admo.ae.assessment.pending.approval';
                } else if (reportName === 'Risk Register') {
                  this.currentColumns = this.riskDetails;
                  this.pdfFileName = 'Risk_Register.pdf';
                  this.pdfHeaderTitle = 'itrisk.management.risk.register.title';
                }
              }
            }
          },
          error: (err: any) => {
            this.isLoading = false;
            this.isShowReport = false;
            this.ewsNotificationService.showErrorNotification(
              this.ewsNotificationService.getLangVal(err.error.errorMsg)
            );
          },
        });
      } else {
        this.isLoading = false;
        this.isShowReport = false;
      }
    }
  }

  public clearRCSA(): void {
    this.searchForm.reset();
    this.enableDisableFields();
    this.isShowReport = false;
    this.isAllFields = true;
    this.isExportDisable = true;
    this.reportDetails = [];
    this.getAllUsers();
  }

  public enableDisableFields(): void {
    this.searchForm.disable();
    this.searchForm.get('reportName')?.enable();
  }

  getRiskColorClass(risk: string): string {
    return this.utilityFile.getRiskColorClass(risk);
  }

  getResidualRiskColorClass(risk: string): string {
    return this.utilityFile.getResidualRiskColorClass(risk);
  }


  getRiskRatingClass(risk: string): string {
    return this.utilityFile.getRiskRatingClass(risk);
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
  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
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


  private getExportConfig(reportName: string) {
    const configMap = {
      'Pending Action Plan': {
        columns: this.actionPlanDetails,
        fileName: 'Pending_Action_Plan.xlsx',
        worksheetName: 'Pending Action Plan',
        titleKey: 'admo.pending.action.plan'
      },
      'AE Assessment Pending for Approval': {
        columns: this.aeAssessmentPending,
        fileName: 'AE_Assessment_Pending_for_Approval.xlsx',
        worksheetName: 'AE Assessment Pending for Approval',
        titleKey: 'admo.ae.assessment.pending.approval'
      },
      'Risk Register': {
        columns: this.riskDetails,
        fileName: 'Risk_Register.xlsx',
        worksheetName: 'Risk Register',
        titleKey: 'admo.risk.register'
      }
    };
    const config = configMap[reportName];
    return {
      columns: config.columns.map((col: any) => ({
        key: col.field,
        width: Math.round((col.width ?? 200) / 10)
      })),
      headers: config.columns.map((col: any) => this.ewsNotificationService.getLangVal(col.title)),
      dataMapper: (item: any) => config.columns.map((col: any) => item[col.field]),
      fileName: config.fileName,
      worksheetName: config.worksheetName,
      title: this.ewsNotificationService.getLangVal(config.titleKey)
    };
  }

  public async exportExcel(dataToExport?: any[]): Promise<void> {
    const exportData = dataToExport ?? this.processData();
    const config = this.getExportConfig(this.searchForm.value.reportName);
    const options: ExcelExportOptions = {
      data: exportData,
      fileName: config.fileName,
      worksheetName: config.worksheetName,
      title: config.title,
      profileName: this.profileName,
      dateTime: this.dateTime,
      columns: config.columns,
      headers: config.headers,
      dataMapper: config.dataMapper,
    };
    await this.exportExcelService.exportExcel(options);
  }

  private processData(): any[] {
    return process(this.reportDetails, {
      filter: this.filters,
      sort: this.sortDescriptor
    }).data;
  }

  public get headerImageUrl(): string {
    return this.exportExcelService.headerImageUrl();
  }


  public userValidate(type: any, value: any) {
    console.log(value);
    if (value.userName === 'All') {
      // Restore from the original list
      const activeUsers = [{ userName: 'All', accountActive: true }, ...this.allActiveUsers];
      this.iaManagerList = [...activeUsers];
      this.businessOwner = [...activeUsers];
    } else {
      // Filter out the selected user from both lists
      this.iaManagerList = this.iaManagerList.filter((user: any) => user.userId !== value.userId);
      this.businessOwner = this.businessOwner.filter((user: any) => user.userId !== value.userId);
    }
  }

}
