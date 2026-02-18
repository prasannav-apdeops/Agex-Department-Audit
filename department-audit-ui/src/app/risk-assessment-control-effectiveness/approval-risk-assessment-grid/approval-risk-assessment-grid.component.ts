import { ChangeDetectorRef, Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ExcelExportData, Workbook ,WorkbookSheetRow, WorkbookSheetRowCell} from '@progress/kendo-angular-excel-export';
import { DataBindingDirective, GridComponent, RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor, process } from '@progress/kendo-data-query';
import { saveAs } from '@progress/kendo-file-saver';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { RiskAssessmentControlService } from '../service/risk-assessment.control.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';



@Component({
  selector: 'grc-approval-risk-assessment-grid',
  templateUrl: './approval-risk-assessment-grid.component.html',
  styleUrls: ['./approval-risk-assessment-grid.component.scss'],
  providers: [DatePipe]

})
export class ApprovalRiskAssessmentGridComponent implements OnInit {
  public approveRejectBtn: string;
  public approveRejectText: string;
  public approveRejectTextHeader: string;
  public isApproveRejectPopupBtn = false;
  public remarksApprovalReject: any;
  public approvedRejectHistory: any;
  public isApproveRejectParams = false;
  public approveRejectDetails = [];
  public approvalStatus: any;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;

  public selectableSettings: SelectableSettings;
  public viewPage: boolean = false;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public rowSelection: any[] = [];
  public pageSize = 10;
  public loading: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public skip = 0;
  public isApproveRejectBtn = false;
  public resumeAllDetails: any = [];
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public hasWriteAccess: boolean = false;
  public profileName: any;
  public today = new Date();
  public isApproveReject = false;
  public isDownload = true;

  constructor(private riskAssessmentService: RiskAssessmentControlService,
    private ewsNotificationService: EwsNotificationService,
    private datePipe: DatePipe,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.initilzation();
  }




  public initilzation(): void {
    this.profileName = sessionStorage.getItem("username");
    this.getScreenSize();
    this.setSelectableSettings();
    this.loadResumeRiskAssessment();
    this.hasWritePermission();
    this.allData = this.allData.bind(this);
  }

  public loadResumeRiskAssessment(): void {
    this.loading = true;
    this.riskAssessmentService.allResumeRiskAssessment().subscribe((response: any) => {
      let sortOrder = ['Initiated', 'Approved'];
      // this.resumeAllDetails = response.result.filter((flag: any) => flag.approvalFlag === 'Y' );
      this.resumeAllDetails = response.result.filter((flag: any) => flag.approvalInitStatus === 'Submitted' || flag.approvalFlag === 'Y' );
      this.resumeAllDetails.forEach((ele:any,index:any)=>{
        this.resumeAllDetails[index].itriskId = ele.itriskId.toString()
      })
      this.resumeAllDetails.sort((a: any, b: any) => {
        return sortOrder.indexOf(a.approvalInitStatus) - sortOrder.indexOf(b.approvalInitStatus);
      });   
      this.isDownload = this.resumeAllDetails?.length > 0 ? false : true;
      this.loading = false;

    }, (err) => {
      this.loading = false;

    },
      () => {
        this.loading = false;

      });
  };




  public onCheckboxChange(e, data): void {
    if (e.target.checked) {
      this.rowSelection.push(data)
    } else {
      let index = this.rowSelection.findIndex((details: any) => details.itriskId === data.itriskId);
      if (index !== -1) {
        this.rowSelection.splice(index, 1);
      }
    }
    if (this.rowSelection.length > 1) {
      this.isApproveRejectBtn = true;
    } else {
      this.isApproveRejectBtn = false;
    }
  }

  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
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
  public setSelectableSettings(): void {
    this.selectableSettings = {
      checkboxOnly: true,
      mode: 'multiple',
      enabled: true
    };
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

  public selectedRows: any = [];
  public onExportItemClick(item) {
    this.selectedRows = [];
    if (this.rowSelection.length > 0) {
      this.rowSelection.forEach(id => {
        let risk = this.resumeAllDetails.find((p: any) => p.itriskId === id.itriskId);
        if (risk) {
          this.selectedRows.push(risk);
        }
      });
      if (item.text == 'PDF') {
        this.resumeAllDetails = this.selectedRows;
        this.gridComponent.saveAsPDF();
        this.loadResumeRiskAssessment()
      } else if (item.text == 'Excel') {
        this.resumeAllDetails = this.selectedRows;
        this.gridComponent.saveAsExcel();
        this.loadResumeRiskAssessment()
      }
    }
    else {
      if (item.text == 'PDF') {
        this.gridComponent.saveAsPDF();
      } else if (item.text == 'Excel') {
        this.gridComponent.saveAsExcel();
      }
    }
  }
  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }
  public onExcelExport(args: any): void {
    args.preventDefault();
    const workbook = args.workbook;
    const rows = workbook.sheets[0].rows;
    rows.forEach((row) => {
      if (row.type === 'data') {
        row.cells.forEach((cell) => {
          switch (cell.value) {
            case "Low": cell.background = '#00b050';
              cell.value = "Low";
              break;
            case "Medium": cell.background = '#FFFF00';
              cell.value = "Medium";
              break;
            case "Medium High": cell.background = '#FFC000';
              cell.value = "Medium High";
              break;
            case "High": cell.background = '#FF0000';
              cell.value = "High";
              break;
          }
        });
      }
    });

    const newDate = Date.now()
    const datewithTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss', '+04:00');
    const profileAndDate = `Report Fetched By: ${this.profileName}\nReport Created On: ${datewithTime}`;
    rows.unshift({
      cells: [
        // Spanned header cell
        {
          value: 'Abu Dhabi Media Office',
          colSpan: 2,
          color: 'black',
          textAlign: 'left',
          fontSize: 18,
          bold: true,
        },
        {
          value: 'Approval Risk Assessment List',
          colSpan: 3,
          color: 'black',
          textAlign: 'center',
          fontSize: 18,
          bold: true,
        }, {
          value: profileAndDate,
          colSpan: 4,
          color: 'black',
          textAlign: 'right',
          fontSize: 16,
          bold: true,
          wrap: true,
        },
      ],
      height: 50,
    });
    workbook.sheets[0].rows = [...workbook.sheets[0].rows,];
    new Workbook(workbook).toDataURL().then((dataUrl: string) => {
      saveAs(dataUrl, `Approval Risk Assessment list.xlsx`);
    });
  }
  public allData(): ExcelExportData {
    const result: ExcelExportData = {
      data: process(this.resumeAllDetails, { filter: this.filters, sort: this.sortDescriptor }).data
    };
    return result;
  }



  get headerImageUrl(): string {
    return 'assets/images/lulu.png' + '?timestamp=' + Date.now();
  }
  public hasWritePermission() {
    let roles = ["ROLE_ARA_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public viewHandler(jsonData: any): void {
    this.riskAssessmentService.riskControlInformation = jsonData;
    this.router.navigate(["/side-navbar", "risk-assessment-control"], {
      queryParams: {
        approve: true,
      }
    })
  }



  public cancelPage(): void {
    this.closeApproveReject();
  }
  public approveReject(type: 'Approve' | 'Reject'): void {
    this.isApproveReject = true;
    const isApprove = type === 'Approve';
    this.approveRejectBtn = this.riskAssessmentService.getLangVal(isApprove ? 'itrisk.management.common.approve' : 'itrisk.management.common.reject');
    this.approveRejectText = this.riskAssessmentService.getLangVal(isApprove ? 'itrisk.management.risk.approve.reason' : 'itrisk.management.risk.reject.reason');
    this.approveRejectTextHeader = this.riskAssessmentService.getLangVal(isApprove ? 'itrisk.management.risk.accept.assessment' : 'itrisk.management.risk.reject.assessment');
    const approvalStatus = isApprove ? 'Approved' : 'Rejected';
    this.approvalStatus = approvalStatus;
    this.approveRejectDetails = this.rowSelection.map((element: any) => ({
      itRiskUniqueId: element.itriskUniqueId.toString(),
      itRiskId: element.itriskId.toString(),
      approvalLevel: 'L1',
      approvalStatus,
    }));
    console.log(this.approveRejectDetails);
  }


  public approveRejectRisk(): void {
    this.isApproveRejectPopupBtn = true;
    this.approveRejectDetails = this.approveRejectDetails.map((detail: any) => ({
      ...detail,
      comments: this.remarksApprovalReject,
    }));
    console.log(this.approveRejectDetails);
    this.riskAssessmentService.approveRejectRiskMultiselect(this.approveRejectDetails).subscribe(
      (riskDetails: any) => {
        console.log(riskDetails);
        this.closeApproveReject();
        this.remarksApprovalReject = null;
        this.loadResumeRiskAssessment();
        if (this.approvalStatus == 'Approved') {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.approval.multiselect'));
        } else {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.rejected.multiselect'));
        }
      },
      err => {
        this.isApproveRejectPopupBtn = false;
      }
    );
  }



  public closeApproveReject(): void {
    this.isApproveReject = false;
    this.rowSelection = [];
    this.isApproveRejectBtn = false;
    this.approveRejectDetails = [];
    this.dataBinding.skip = 0;
    this.isApproveRejectPopupBtn = false;
    this.remarksApprovalReject = null;
    this.loadResumeRiskAssessment();
    this.resumeAllDetails.forEach((item:any) => item.selected = false);
  }

  public isCheckboxDisabled(dataItem: any): boolean {
    return dataItem?.approvalInitStatus === 'Approved'; // Example condition
  }


}
