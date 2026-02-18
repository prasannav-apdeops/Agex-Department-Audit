import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { GridComponent, SelectableSettings } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor, process } from '@progress/kendo-data-query';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { ExcelExportOptions, ExportExcelService } from 'src/app/export-excel/export-excel.service';
import { DatePipe } from '@angular/common';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
@Component({
  selector: 'grc-admo-create-action-plan-grid',
  templateUrl: './admo-create-action-plan-grid.component.html',
  styleUrls: ['./admo-create-action-plan-grid.component.scss'],
  providers: [DatePipe]

})
export class AdmoCreateActionPlanGridComponent implements OnInit {

  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public pageSize = 10;
  public skip = 0;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public loading: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  public resumeAllDetails: any[] = [];
  public assessmentSummaryDetails: any = [];
  public activeRouterLink: any;
  public headerText: string = "Create Action Plan";
  public profileName: any = sessionStorage.getItem("username");
  public dateTime: any;
  public isExportDisable = true;
  public isWorkFlowLog = false;
  public passingWorkFlowDetails: any;
  public groupNameObj: any = sessionStorage.getItem("userDetails");
  public groupName: string;
  public entityName: any;

  constructor(private ewsNotificationService: EwsNotificationService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private datePipe: DatePipe,
    private exportExcelService: ExportExcelService,
    private admoRCSAService: AdmoRCSAService) {
    this.activatedRoute.url.subscribe((urlSegments: any) => {
      const pathValue = urlSegments[urlSegments.length - 1].path;
      this.activeRouterLink = pathValue;
      this.headerText = pathValue === 'admo-create-action-plan' ? 'admo.risk.assessment.create.action.plan' : 'admo.risk.assessment.action.plan.tracker';
      this.pdfTitle = pathValue === 'admo-create-action-plan' ? 'Create Action Plan List' : 'Action Plan Tracker List';
    });
    const s = JSON.parse(sessionStorage.getItem("userDetails"));
    this.groupName = s.userGroups.split('-')[1];
    this.entityName = s.userGroups.split('-')[2];
  }

  public hasWriteAccess: boolean = false;
  public hasWritePermission() {
    let roles = ["ADMO_ROLE_CAP_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  ngOnInit(): void {
    this.getScreenSize();
    this.getFindAllRiskAssessment();
    this.dateTime = this.datePipe.transform(Date.now(), 'dd-MM-yyyy HH:mm:ss');
    this.admoRCSAService.workFlowDetailsLog.subscribe((value) => {
      this.isWorkFlowLog = value;
    });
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

  public getFindAllRiskAssessment(): void {
    this.loading = true;
    this.admoRCSAService.findAllRiskAssessment().subscribe({
      next: (response) => {
        this.resumeAllDetails = this.processResumeData(response.result);
        this.loading = false;
        this.isExportDisable = this.resumeAllDetails.length === 0;
      },
      error: (err) => {
        this.loading = false;
        this.isExportDisable = true;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }


  

  public processResumeData(resumeData: any[]): any[] {
    const filteredData = this.entityName === 'Internal Audit Office'
      ? resumeData.filter((element: any) =>
        (element.finalApproverSubmitFlag === 'Y' && element.finalApproverSubmitButtonFlag === 'Y')
      )
      : resumeData
        .filter((element: any) =>
          (element.finalApproverSubmitFlag === 'Y' && element.finalApproverSubmitButtonFlag === 'Y' && element.auditableEntity === this.entityName)
        )
    return filteredData
      .sort(this.exportExcelService.sortResumeData.bind(this.exportExcelService));
  }

  public viewHandler(dataItem): void {
    if (this.activeRouterLink === 'admo-create-action-plan') {
      this.admoRCSAService.admoRiskAssessmentCreateDetails = dataItem;
      this.router.navigate(["/side-navbar", "admo-create-action-plan-summary"], {
        queryParams: {
          creatactionsummary: 'create-action-plan-summary',
        }
      })
    } else {
      this.admoRCSAService.admoRiskAssessmentCreateDetails = dataItem;
      this.router.navigate(["/side-navbar", "admo-action-tracker-plan"], {
        queryParams: {
          actiontrackerplan: 'action-plan-tracker',
        }
      })
    }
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


  public pdfTitle = 'Create Action Plan';
  public async exportExcel(dataToExport?: any[]): Promise<void> {
    const exportData = dataToExport ?? this.processData();
    const options: ExcelExportOptions = {
      data: exportData,
      fileName: this.headerText === 'Create Action Plan' ? 'Create Action Plan.xlsx' : 'Action Plan Tracker.xlsx',
      worksheetName: this.headerText === 'Create Action Plan' ? 'Create Action Plan List' : 'Action Plan Tracker List',
      title: this.headerText === 'Create Action Plan' ? 'Create Action Plan List' : 'Action Plan Tracker List',
      profileName: this.profileName,
      dateTime: this.dateTime,
      columns: [
        { key: 'aeRiskUniqueId', width: 15 },
        { key: 'financialYear', width: 25 },
        { key: 'auditableEntityString,', width: 25 },
        { key: 'auditableEntity', width: 25 },
        { key: 'auditableEntityUniqueId', width: 25 },
        { key: 'businessOwner', width: 25 },
        { key: 'iaManager', width: 25 },
        { key: 'approver', width: 25 },
        { key: 'status', width: 25 },
      ],
      headers: ['AE Risk Assessment ID', 'Financial Year', 'Auditable Entity (AE) String', 'Auditable Entity', 'Auditable Entity ID',
        'Process Owner', 'IA Manager', 'Approver', 'Status'
      ],
      dataMapper: (item) => [item.aeRiskUniqueId, item.financialYear, item.auditableEntityString,
      item.aeRiskUniqueId, item.auditableEntityUniqueId,
      item.businessOwner, item.iaManager, item.approver,
      item.status
      ],
    };
    await this.exportExcelService.exportExcel(options);
  }

  private processData(): any[] {
    return process(this.resumeAllDetails, {
      filter: this.filters,
      sort: this.sortDescriptor
    }).data;
  }

  public get headerImageUrl(): string {
    return this.exportExcelService.headerImageUrl();
  }

  public showWorkFlow(dataItem): void {
    this.passingWorkFlowDetails = dataItem;
    this.isWorkFlowLog = true;
  }
}
