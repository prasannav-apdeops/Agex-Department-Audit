import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { GridComponent, SelectableSettings } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor, process } from '@progress/kendo-data-query';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { ExcelExportOptions, ExportExcelService } from 'src/app/export-excel/export-excel.service';
import { DatePipe } from '@angular/common';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-admo-approval-risk-summary',
  templateUrl: './admo-approval-risk-summary.component.html',
  styleUrls: ['./admo-approval-risk-summary.component.scss'],
  providers: [DatePipe]

})
export class AdmoApprovalRiskSummaryComponent implements OnInit {


  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(TooltipDirective) public tooltipDir2: TooltipDirective;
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
  public profileName: any = sessionStorage.getItem("username");
  public dateTime: any;
  public isExportDisable = true;
  public groupNameObj: any = sessionStorage.getItem("userDetails");
  public groupName: string;
  public entityName: any;
  constructor(private ewsNotificationService: EwsNotificationService,
    private router: Router,
    private datePipe: DatePipe,
    private exportExcelService: ExportExcelService,
    private admoRCSAService: AdmoRCSAService) { }


  ngOnInit(): void {
    this.getScreenSize();
    this.getFindAllRiskAssessment();
    this.dateTime = this.datePipe.transform(Date.now(), 'dd-MM-yyyy HH:mm:ss');
    this.admoRCSAService.workFlowDetailsLog.subscribe((value) => {
      this.isWorkFlowLog = value;
    });
    const s = JSON.parse(sessionStorage.getItem("userDetails"));
    this.groupName = s.userGroups.split('-')[1];
    this.entityName = s.userGroups.split('-')[2];
    console.log('Group entityName:', this.entityName);
  }

  public hasWriteAccess: boolean = false;
  public hasWritePermission() {
    let roles = ["ADMO_ROLE_ARA_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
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
      (element.iaResidualSubmitFlag === 'Y' && element.poResidualSubmitFlag === 'Y'
        && element.finalApproverSubmitButtonFlag === 'Y')
      )
      : resumeData
        .filter((element: any) =>
        (element.iaResidualSubmitFlag === 'Y' && element.poResidualSubmitFlag === 'Y'
          && element.finalApproverSubmitButtonFlag === 'Y' && element.auditableEntity === this.entityName)
        )
    return filteredData
      .map((element: any) => ({
        ...element,
        isActiveSwitch: element.activeFlag === 'Y',
      }))
      .sort(this.exportExcelService.sortResumeData.bind(this.exportExcelService));
  }


  public viewHandler(dataItem): void {
    this.admoRCSAService.admoRiskAssessmentCreateDetails = dataItem;
    this.router.navigate(["/side-navbar", "admo-approve-risk-details"], {
      queryParams: {
        approvesummary: 'admo-approve-risk',
      }
    })
  }

  public approvalChanges(dataItem: any): void {
    this.admoRCSAService.admoRiskAssessmentCreateDetails = dataItem;
    this.router.navigate(["/side-navbar", "admo-approve-risk-dashboard"], {
      queryParams: {
        approvedashboard: 'admo-approve-dashboard',
      }
    });
  }

  isWorkFlowLog: boolean = false;
  public passingWorkFlowDetails: any;

  public showWorkFlow(dataItem): void {
    this.passingWorkFlowDetails = dataItem;
    this.isWorkFlowLog = true;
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
      fileName: 'Approval Risk Assessment.xlsx',
      worksheetName: 'Approval Risk Assessment',
      title: 'Approval Risk Assessment List',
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


}