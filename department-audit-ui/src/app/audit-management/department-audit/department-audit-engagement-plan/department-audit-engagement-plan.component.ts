import { Component, HostListener, OnInit } from "@angular/core";
import { EwsNotificationService } from "src/app/services/ews-notification.service";
import { finalize } from "rxjs/operators";
import { ActivatedRoute, Router } from "@angular/router";
import { PagerType } from "@progress/kendo-angular-pager";
import { PagerPosition } from "@progress/kendo-angular-listview";
import {
  filterBy,
  CompositeFilterDescriptor,
  FilterDescriptor,
  SortDescriptor,
  orderBy,
} from "@progress/kendo-data-query";
import { GridDataResult, PageChangeEvent } from "@progress/kendo-angular-grid";
import { DepartmentRiskAssessmentService } from "../department-risk-assessment/service/department-risk-assessment.service";
import { DepartmentAuditEngagementPlanService } from "./service/department-audit-engagement-plan.service";

@Component({
  selector: "department-audit-engagement-plan",
  templateUrl: "./department-audit-engagement-plan.component.html",
  styleUrls: ["./department-audit-engagement-plan.component.scss"],
})
export class DepartmentAuditEngagementPlanComponent implements OnInit {
  isLoading: boolean = false;
  skip = 0;
  pageSize = 10;
  buttonCount = 5;
  public type: PagerType = "numeric";
  public position: PagerPosition = "bottom";
  public maxGridWidth: any;
  public gridView: GridDataResult;
  info = true;
  previousNext = true;
  public userGroup: string = "";
  public userName: string = "";
  public userId: string = "";
  public engagementData: any[] = [];
  public filters: CompositeFilterDescriptor | null = null;
  public sortDescriptor: SortDescriptor[] = [];
  public raSno: string = "";

  sampleEngagementData = [
    {
      diapId: "DIAP-2025-001",
      departmentName: "Finance",
      financialYear: "2025-2026",
      month: "January",
      dateRange: "01-01-2026 to 31-01-2026",
      auditorName: "Rahul Sharma",
      reviewerName: "Anita Verma",
      status: "Approved",
      takeAction: "view",
    },
    {
      diapId: "DIAP-2025-002",
      departmentName: "Human Resources",
      financialYear: "2025-2026",
      month: "February",
      dateRange: "01-02-2026 to 28-02-2026",
      auditorName: "Priya Nair",
      reviewerName: "Sandeep Kumar",
      status: "Submitted",
      takeAction: "view",
    },
    {
      diapId: "DIAP-2025-003",
      departmentName: "IT",
      financialYear: "2025-2026",
      month: "March",
      dateRange: "01-03-2026 to 31-03-2026",
      auditorName: "Arjun Mehta",
      reviewerName: "Neha Joshi",
      status: "Approved",
      takeAction: "view",
    },
    {
      diapId: "DIAP-2025-004",
      departmentName: "Operations",
      financialYear: "2025-2026",
      month: "April",
      dateRange: "01-04-2026 to 30-04-2026",
      auditorName: "Vikram Singh",
      reviewerName: "Kavita Rao",
      status: "Rejected",
      takeAction: "view",
    },
    {
      diapId: "DIAP-2025-005",
      departmentName: "Procurement",
      financialYear: "2025-2026",
      month: "May",
      dateRange: "01-05-2026 to 31-05-2026",
      auditorName: "Manoj Gupta",
      reviewerName: "Sneha Reddy",
      status: "Pending",
      takeAction: "view",
    },
  ];

  engagementHeader = [
    { fieldName: "sno", displayName: "S. No.", width: "50" },
    {
      fieldName: "diapId",
      displayName: "DIAP ID",
      width: "110",
    },
    { fieldName: "departmentName", displayName: "Department", width: "100" },
    {
      fieldName: "financialYear",
      displayName: "Financial Year",
      width: "100",
    },
    { fieldName: "month", displayName: "Month", width: "130" },
    { fieldName: "dateRange", displayName: "Date Range", width: "100" },
    { fieldName: "auditorName", displayName: "Auditor", width: "100" },
    { fieldName: "reviewerName", displayName: "Reviewer", width: "100" },
    { fieldName: "status", displayName: "Status", width: "100" },
    {
      fieldName: "takeAction",
      displayName: "Take Actions",
      width: "70",
      className: "center-class",
      action: "view",
    },
  ];

  constructor(
    private ewsNotificationService: EwsNotificationService,
    private departmentAuditEngagementPlanService: DepartmentAuditEngagementPlanService,
    private departmentRiskAssessmentService: DepartmentRiskAssessmentService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
  ) {}
  ngOnInit(): void {
    const userDetails = JSON.parse(
      sessionStorage.getItem("userDetails") || "{}",
    );
    this.userName = userDetails["username"] || "";
    this.userId = userDetails["username"] || "";
    const usg = userDetails["userGroups"] || [];
    if (usg.indexOf("Audit-Checker") >= 0) this.userGroup = "Checker";
    this.getScreenSize();
    this.getEngagementPlan();
    this.userGroup = "Checker";
  }

  @HostListener("window:resize", ["$event"])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 130 + "px";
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
    let data = this.engagementData;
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
    if (exportType === "PDF") {
      // this.downloadFile('PDF');
    } else if (exportType === "Excel") {
      this.downloadFile("Excel");
    }
  }

  onAction(dataItem: any, type: "view" | "edit"): void {
    const id = dataItem.diapId;
    if (!id) return;
     this.router.navigate(["/side-navbar/engagement-plan-summary", id]);
  }

  getEngagementPlan(): void {
    this.engagementData = [...this.sampleEngagementData];
  }

  // getEngagementPlan(): void {
  //   this.isLoading = true;
  //   this.departmentAuditEngagementPlanService
  //     .getAllEngagementPlan()
  //     .pipe(
  //       finalize(() => {
  //         this.isLoading = false;
  //       }),
  //     )
  //     .subscribe({
  //       next: (response) => {
  //         this.engagementData = response;
  //         this.departmentRiskAssessmentService.getUserName(this.userId).subscribe((name) => {
  //           this.userName = name;
  //         });
  //       },
  //       error: (error) => {
  //         console.error("Failed to fetch assessments:", error);
  //       },
  //     });
  // }

  downloadFile(fileType: "PDF" | "Excel"): void {
    this.isLoading = true;
    const serviceCall =
      fileType === "PDF"
        ? this.departmentAuditEngagementPlanService.exportPDF(this.userName)
        : this.departmentAuditEngagementPlanService.exportExcel(this.userName);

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
