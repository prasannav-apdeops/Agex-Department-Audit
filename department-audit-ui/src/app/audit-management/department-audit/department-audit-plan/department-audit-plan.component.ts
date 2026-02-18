import { Component, HostListener, OnInit } from '@angular/core';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';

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
import { ApproveRiskAssessmentService } from '../department-approve-risk-assessment/service/approve-risk-assessment.service';
import { DepartmentAuditPlanService } from './service/department-audit-plan.service';

@Component({
  selector: "department-audit-plan",
  templateUrl: "./department-audit-plan.component.html",
  styleUrls: ["./department-audit-plan.component.scss"],
})
export class DepartmentAuditPlanComponent implements OnInit {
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

  auditPlanHeader = [
    // {
    //   fieldName: 'isChecked',
    //   displayName: '',
    //   width: '20',
    //   className: 'center-class',
    // },
    { fieldName: 'sno', displayName: 'S. No.', width: '50' },
    {
      fieldName: 'diapId',
      displayName: 'DIAP ID',
      width: '150',
    },
    { fieldName: 'department', displayName: 'Department', width: '130' },
    { fieldName: 'financialYear', displayName: 'Financial Year', width: '100' },
    { fieldName: 'month', displayName: 'Month', width: '100' },
    { fieldName: 'dateRange', displayName: 'Date Range', width: '100' },
    { fieldName: 'auditor', displayName: 'Auditor', width: '100' },
    { fieldName: 'reviewer', displayName: 'Reviewer', width: '100' },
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
    private auditPlanService:DepartmentAuditPlanService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
  ) { }

  ngOnInit(): void {
    const userDetails = JSON.parse(
      sessionStorage.getItem('userDetails') || '{}',
    );
    this.userName = userDetails['username'] || '';
    this.userId = userDetails['username'] || '';
    this.getScreenSize();
    this.getApproveList();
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

  onExportClick(event: any): void {
    const exportType = event.text;
    if (exportType === 'PDF') {
      // this.downloadFile'PDF');
    } else if (exportType === 'Excel') {
      this.downloadFile('Excel');
    }
  }

  createAuditPlan(): void {
    console.log("Create Audit Plan");
      this.router.navigate(['/side-navbar/audit-plan/create-audit-plan']);
    // }
  }
  onAction(dataItem: any): void {
    console.log("Edit Audit Plan");
    const id = dataItem.riskAssessmentId;
    sessionStorage.setItem("selectedRiskTab", "0");
    if (!id) return;

    this.router.navigate(["/side-navbar/edit-audit-plan", id]);

  }

  getApproveList(): void {

    this.riskAssessmentData = [
      {
        sno: 1,
        diapId: 'DIAP-2026-001',
        department: 'Finance',
        financialYear: '2025-2026',
        month: 'January',
        dateRange: 'Feb 1 - Feb 15',
        auditor: 'Ravi Kumar',
        reviewer: 'Anita Sharma',
        status: 'Completed',
        takeAction: 'view'
      },
      {
        sno: 2,
        diapId: 'DIAP-2026-002',
        department: 'HR',
        financialYear: '2025-2026',
        month: 'February',
        dateRange: 'Jan 1 - Jan 28',
        auditor: 'Suresh Babu',
        reviewer: 'Priya Nair',
        status: 'Pending',
        takeAction: 'view'
      }
    ];

  }

  downloadFile(fileType: "PDF" | "Excel"): void {
    // this.isLoading = true;
    // const approveId = 140083;
    // const serviceCall =
    //   fileType === "PDF"
    //     ? this.approveRiskAssessmentService.exportPDF(this.userName)
    //     : this.approveRiskAssessmentService.exportExcel(this.userName, approveId);

    // serviceCall
    //   .pipe(
    //     finalize(() => {
    //       this.isLoading = false;
    //     }),
    //   )
    //   .subscribe(
    //     (response: Blob) => {
    //       const blob = new Blob([response], {
    //         type:
    //           fileType === "PDF"
    //             ? "application/pdf"
    //             : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    //       });

    //       const url = window.URL.createObjectURL(blob);
    //       const a = document.createElement("a");
    //       a.href = url;
    //       a.download = `Dashboard${fileType}.${fileType === "PDF" ? "pdf" : "xlsx"
    //         }`;
    //       a.click();
    //       window.URL.revokeObjectURL(url);
    //     },
    //     (error) => {
    //       console.error(`Error exporting ${fileType} report:`, error);
    //       this.ewsNotificationService.showErrorNotification(
    //         `Failed to export the ${fileType} report. Please try again.`,
    //       );
    //     },
    //   );
  }

}
