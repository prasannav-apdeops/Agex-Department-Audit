import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { GridComponent, RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor, process } from '@progress/kendo-data-query';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { ExcelExportOptions, ExportExcelService } from 'src/app/export-excel/export-excel.service';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-admo-perform-risk-summary',
  templateUrl: './admo-perform-risk-summary.component.html',
  styleUrls: ['./admo-perform-risk-summary.component.scss'],
  providers: [DatePipe]

})
export class AdmoPerformRiskSummaryComponent implements OnInit {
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
  public deactivateForm: FormGroup;
  public dialogBoxTitle: string = "master.common.take.deactivate";
  public showDeleteConfirmationDialog: boolean = false;
  public btnDisable: boolean = false;
  public deactivateDetails: any;
  public rowSelection: any[] = [];
  public resumeAllDetails: any = [];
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
    private fb: FormBuilder,
    private datePipe: DatePipe,
    private exportExcelService: ExportExcelService,
    private admoRCSAService: AdmoRCSAService) { }


  ngOnInit(): void {
    this.getScreenSize();
    this.getFindAllRiskAssessment();
    this.formDeactivate();
    this.hasWritePermission();
    this.dateTime = this.datePipe.transform(Date.now(), 'dd-MM-yyyy HH:mm:ss');
    this.admoRCSAService.workFlowDetailsLog.subscribe((value) => {
      this.isWorkFlowLog = value;
    });
    const s = JSON.parse(sessionStorage.getItem("userDetails"));
    this.groupName = s.userGroups.split('-')[1];
    this.entityName = s.userGroups.split('-')[2];
  }

  public hasWriteAccess: boolean = false;
  public hasWritePermission() {
    let roles = ["ADMO_ROLE_PRA_W_ERM"];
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

  private isDeactivateStatus(status: string): boolean {
    const deactivateStatuses = [
      'IR Submitted for IA Manager Review',
      'IR Submitted for Process Owner Review',
      'RR Submitted for IA Manager Review',
      'RR Submitted for Process Owner Review',
      'Process Owner RR Review Accepted'
    ];
    return deactivateStatuses.includes(status);
  }
  private getDeactivateFlag(status: string, softDeactivateFlag: string): boolean {
    return this.isDeactivateStatus(status) || softDeactivateFlag === 'Y';
  }

  public getFindAllRiskAssessment(): void {
    this.loading = true;
    this.resumeAllDetails = [];
    this.admoRCSAService.findAllRiskAssessment().subscribe({
      next: (response) => {

        this.resumeAllDetails = this.processResumeData(response.result);
        this.resumeAllDetails.forEach((element: any, index: any) => {
          this.resumeAllDetails[index].isDeactivateFlag = this.getDeactivateFlag(element.status, element.softDeactivateFlag);
        });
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
      ? resumeData
      : resumeData.filter((element: any) =>
        element.aeRiskSubmitFlag === 'Y' && element.auditableEntity === this.entityName
      );
    return filteredData
      .map((element: any) => ({
        ...element,
        isActiveSwitch: element.activeFlag === 'Y',
      }))
      .sort(this.exportExcelService.sortResumeData.bind(this.exportExcelService));
  }

  public viewHandler(dataItem): void {
    this.admoRCSAService.admoRiskAssessmentCreateDetails = dataItem;
    this.router.navigate(["/side-navbar", "admo-perform-risk-summary"], {
      queryParams: {
        performrisksummary: 'admo-perform-risk',
      }
    })
  }

  public removeHandler(event: any): void {
    this.deactivateDetails = event;
    console.log(this.deactivateDetails);
    if (this.deactivateDetails.activeFlag == "Y") {
      this.dialogBoxTitle = "admo.deactivate.action";
    } else {
      this.dialogBoxTitle = "master.common.take.activate";
    }
    this.showDeleteConfirmationDialog = true;
    this.formDeactivate();
  }
  public formDeactivate(): void {
    this.deactivateForm = this.fb.group({
      remarks: new FormControl(null)
    });
  }

  public cancelDelete(): void {
    this.closeDeleteConfirmationDialog();
  }

  public confirmDeactivate(): void {
    const finalJson = {
      aeRiskAssessmentId: this.deactivateDetails.aeRiskAssessmentId,
      reason: this.deactivateForm.value.remarks,
    };
    if (this.deactivateDetails.softDeactivateFlag == "N") {
      this.btnDisable = true;
      this.loading = true;
      this.admoRCSAService.admoDeactivateFlowPermformRCSA(finalJson).subscribe({
        next: (response) => {
          console.log(response);
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal(response.result));
          this.closeDeleteConfirmationDialog();
          this.btnDisable = false;
          this.loading = false;
          this.showDeleteConfirmationDialog = false;
        },
        error: (err) => {
          this.loading = false;
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        },
      });
    }
  }

  public closeDeleteConfirmationDialog(): void {
    this.showDeleteConfirmationDialog = false;
    this.btnDisable = false;
    this.deactivateForm.reset();
    this.getFindAllRiskAssessment();

  }

  public checkTrim(): void {
    this.getTrimmedLevelValue();
  }

  private getTrimmedLevelValue(): string {
    let levelValue = this.deactivateForm.get('reason')?.value;
    if (typeof levelValue === 'string') {
      levelValue = levelValue.trim();
      this.deactivateForm.get('reason')?.setValue(levelValue, { emitEvent: false });
    }
    return levelValue;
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
      fileName: 'Perform Risk Assessment.xlsx',
      worksheetName: 'Perform Risk Assessment',
      title: 'Perform Risk Assessment List',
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
