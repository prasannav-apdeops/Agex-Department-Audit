import { Component, HostListener, OnInit } from '@angular/core';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ApproveRiskAssessmentService } from './service/approve-risk-assessment.service';
import { finalize } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { PagerType } from '@progress/kendo-angular-pager';
import { PagerPosition } from '@progress/kendo-angular-listview';
import {
  filterBy,
  CompositeFilterDescriptor,
  FilterDescriptor,
  SortDescriptor,
  orderBy,
} from '@progress/kendo-data-query';
import { GridDataResult, PageChangeEvent } from '@progress/kendo-angular-grid';
import { DepartmentRiskAssessmentService } from '../department-risk-assessment/service/department-risk-assessment.service';

@Component({
  selector: 'approve-risk-assessment',
  templateUrl: './approve-risk-assessment.component.html',
  styleUrls: ['./approve-risk-assessment.component.scss'],
})
export class ApproveRiskAssessmentComponent implements OnInit {
  isLoading: boolean = false;
  skip = 0;
  pageSize = 10;
  buttonCount = 5;
  public type: PagerType = 'numeric';
  public position: PagerPosition = 'bottom';
  public maxGridWidth: any;
  public gridView: GridDataResult;
  info = true;
  previousNext = true;
  public userGroup: string = '';
  public userName: string = '';
  public userId: string = '';
  public riskAssessmentData: any[] = [];
  public filters: CompositeFilterDescriptor | null = null;
  public sortDescriptor: SortDescriptor[] = [];
  public showHistory: boolean = false;
  public assessmentHistory: any[] = [];
  public raSno: string = '';

  riskHeader = [
    // {
    //   fieldName: 'isChecked',
    //   displayName: '',
    //   width: '20',
    //   className: 'center-class',
    // },
    { fieldName: 'sno', displayName: 'S. No.', width: '50' },
    {
      fieldName: 'riskAssessmentId',
      displayName: 'Risk Assessment ID',
      width: '110',
    },
    { fieldName: 'financialYear', displayName: 'Financial Year', width: '100' },
    {
      fieldName: 'financialPeriod',
      displayName: 'Financial Period',
      width: '100',
    },
    { fieldName: 'departmentName', displayName: 'Department', width: '130' },
    { fieldName: 'approverName', displayName: 'Approver', width: '100' },
    { fieldName: 'status', displayName: 'Status', width: '100' },
    {
      fieldName: 'takeAction',
      displayName: 'Take Actions',
      width: '70',
      className: 'center-class',
      action: 'view',
    },
  ];

  constructor(
    private ewsNotificationService: EwsNotificationService,
    private approveRiskAssessmentService: ApproveRiskAssessmentService,
    private departmentRiskAssessmentService: DepartmentRiskAssessmentService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
  ) {}
  ngOnInit(): void {
    const userDetails = JSON.parse(
      sessionStorage.getItem('userDetails') || '{}',
    );
    this.userName = userDetails['username'] || '';
    this.userId = userDetails['username'] || '';
    const usg = userDetails['userGroups'] || [];
    if (usg.indexOf('Audit-Approver') >= 0) this.userGroup = 'Approver';
    this.getScreenSize();
    this.getApproveList();
    this.userGroup = 'Approver'
  }

  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 130 + 'px';
  }

  onPageChange(event: PageChangeEvent): void {
    this.skip = event.skip;
    this.pageSize = event.take;
    this.loadGridData();
  }

  public onFilterChange(event: CompositeFilterDescriptor | null): void {
    this.filters = event || null;
    this.skip = 0;
    this.loadGridData();
  }

  public onSortChange(event: SortDescriptor[]): void {
    this.sortDescriptor = event;
    this.loadGridData();
  }

  loadGridData(): void {
    let data = this.riskAssessmentData;
    if (this.filters && this.filters.filters?.length > 0) {
      data = filterBy(data, this.filters);
    }
    if (this.sortDescriptor && this.sortDescriptor.length) {
      data = orderBy(data, this.sortDescriptor);
    }
    this.gridView = {
      data: data.slice(this.skip, this.skip + this.pageSize),
      total: data.length,
    };
  }
  onHistoryClick(dataItem: any): void {
    this.raSno = dataItem.sno;
    if (this.raSno) {
      this.getRiskHistory();
    }
  }

  onCloseHistory(): void {
    this.showHistory = false;
  }

  onExportClick(event: any): void {
    const exportType = event.text;
    if (exportType === 'PDF') {
      // this.downloadFile'PDF');
    } else if (exportType === 'Excel') {
      this.downloadFile('Excel');
    }
  }

  onApproveClick(dataItem: any): void {
    const id = dataItem.riskAssessmentId;
    if (id && this.userGroup === 'Approver') {
      this.router.navigate(['/side-navbar/approve-risk-summary', id]);
    }
  }

  getApproveList(): void {
    this.isLoading = true;
    this.approveRiskAssessmentService
      // .getApproveRiskAssessments(this.userId)
      .getApproveRiskAssessments("AGEX RCSA")
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.riskAssessmentData = response;
          this.departmentRiskAssessmentService.getUserName(this.userId).subscribe((name) => {
            this.userName = name;
          });
        },
        error: (error) => {
          console.error('Failed to fetch assessments:', error);
        },
      });
  }

  getRiskHistory(): void {
    this.isLoading = true;
    this.approveRiskAssessmentService
      .getRiskAssessmentsHistory(this.raSno)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.assessmentHistory = response;
          this.showHistory = true;
          // this.riskAssessmentData = response;
        },
        error: (error) => {
          console.error('Failed to fetch assessments:', error);
        },
      });
  }


  downloadFile(fileType: "PDF" | "Excel"): void {
    this.isLoading = true;
    const approveId = "AGEX RCSA"; 
    const serviceCall =
      fileType === "PDF"
        ? this.approveRiskAssessmentService.exportPDF(this.userName)
        : this.approveRiskAssessmentService.exportExcel(this.userName,approveId);

    serviceCall
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe(
        (response: Blob) => {
          const blob = new Blob([response], {
            type:
              fileType === "PDF"
                ? "application/pdf"
                : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          });

          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `Dashboard${fileType}.${
            fileType === "PDF" ? "pdf" : "xlsx"
          }`;
          a.click();
          window.URL.revokeObjectURL(url);
        },
        (error) => {
          console.error(`Error exporting ${fileType} report:`, error);
          this.ewsNotificationService.showErrorNotification(
            `Failed to export the ${fileType} report. Please try again.`,
          );
        },
      );
  }
}
