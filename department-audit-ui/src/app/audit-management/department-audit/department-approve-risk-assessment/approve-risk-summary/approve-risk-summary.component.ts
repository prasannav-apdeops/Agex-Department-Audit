import { Component, HostListener, OnInit } from "@angular/core";
import { EwsNotificationService } from "src/app/services/ews-notification.service";
import { ApproveRiskSummaryService } from "./service/approve-risk-summary.service";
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
import { DepartmentRiskAssessmentService } from "../../department-risk-assessment/service/department-risk-assessment.service";

@Component({
  selector: "approve-risk-summary",
  templateUrl: "./approve-risk-summary.component.html",
  styleUrls: ["./approve-risk-summary.component.scss"],
})
export class ApproveRiskSummaryComponent implements OnInit {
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
  public riskAssessmentData: any[] = [];
  public riskApproveData: any[] = [];
  public filters: CompositeFilterDescriptor | null = null;
  public sortDescriptor: SortDescriptor[] = [];
  public isShowDialogue: boolean = false;
  public isCreateApprove: boolean = false;
  public acceptReason: String = "";
  public isApprove: boolean = false;
  public riskAssessmentId: string = "";
  public haveStatus: boolean = false;
  public currentStatus: string = "";
  public haveAccepted: boolean = false;
  public raSno: string = "";

  riskHeader = [
    { fieldName: "sno", displayName: "S. No.", width: "50" },
    {
      fieldName: "riskAssessmentId",
      displayName: "Risk Assessment ID",
      width: "110",
    },
    { fieldName: "financialYear", displayName: "Financial Year", width: "100" },
    {
      fieldName: "financialPeriod",
      displayName: "Financial Period",
      width: "100",
    },
    { fieldName: "departmentName", displayName: "Department", width: "130" },
    { fieldName: "approverName", displayName: "Approver", width: "100" },
    { fieldName: "status", displayName: "Status", width: "100" },
  ];

  riskApproveHeader = [
    { fieldName: "sno", displayName: "S. No.", width: 80 },
    { fieldName: "riskId", displayName: "Risk ID", width: 180 },
    { fieldName: "mainScopeName", displayName: "Main Scope", width: 180 },
    { fieldName: "subScopeName", displayName: "Sub Scope", width: 200 },
    { fieldName: "riskName", displayName: "Risk Name", width: 200 },
    {
      fieldName: "riskDescription",
      displayName: "Risk Description",
      width: 300,
    },
    { fieldName: "riskCategory", displayName: "Risk Category", width: 150 },
    { fieldName: "riskOwnerName", displayName: "Risk Owner", width: 180 },
    { fieldName: "impactScore", displayName: "Impact Score", width: 120 },
    { fieldName: "impact", displayName: "Impact", width: 120 },
    {
      fieldName: "likelihoodScore",
      displayName: "Likelihood Score",
      width: 120,
    },
    { fieldName: "liklihoodLabel", displayName: "Likelihood", width: 120 },
    {
      fieldName: "inherentRiskScore",
      displayName: "Inherent Risk Score",
      width: 180,
    },
    {
      fieldName: "inherentRiskRating",
      displayName: "Inherent Risk Rating",
      width: 180,
    },
    {
      fieldName: "inherentRemarks",
      displayName: "Inherent Remarks",
      width: 180,
    },
    {
      fieldName: "keyControlLevel",
      displayName: "Key Control Level",
      width: 180,
    },
    {
      fieldName: "keyControlScore",
      displayName: "Key Control Score",
      width: 180,
    },
    {
      fieldName: "keyControls",
      displayName: "Key Controls",
      width: 180,
    },
    {
      fieldName: "residualRiskScore",
      displayName: "Residual Risk Score",
      width: 180,
    },
    {
      fieldName: "residualRiskRating",
      displayName: "Residual Risk Ratings",
      width: 180,
    },
    {
      fieldName: "residualRiskRemarks",
      displayName: "Residual Risk Remarks",
      width: 180,
    },
    {
      fieldName: "contigencyPlan",
      displayName: "Contingency Plan",
      width: 180,
    },
    {
      fieldName: "planOwnerName",
      displayName: "Plan Owner",
      width: 180,
    },
    {
      fieldName: "dueDate",
      displayName: "Due Date",
      width: 180,
    },
    {
      fieldName: "planRemarks",
      displayName: "Plan Remarks",
      width: 180,
    },
  ];

  constructor(
    private ewsNotificationService: EwsNotificationService,
    private approveRiskSummaryService: ApproveRiskSummaryService,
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
    if (usg.indexOf("Audit-Approver") >= 0) this.userGroup = "Approver";
    this.activatedRoute.paramMap.subscribe((params) => {
      this.riskAssessmentId = params.get("assessmentId") || "";
    });
    this.getScreenSize();
    this.getRiskAssessmentById();
    this.userGroup = "Approver";
  }

  onCloseDialogue() {
    this.isShowDialogue = false;
    this.isApprove = false;
    this.acceptReason = "";
  }

  onSubmitApprove(): void {
    const isApproved = this.isApprove;
    const payload = isApproved
      ? {
          approvedById: this.userId,
          approvedByName: this.userName,
          approveReason: this.acceptReason,
        }
      : {
          rejectedById: this.userId,
          rejectedByName: this.userName,
          rejectReason: this.acceptReason,
        };

    isApproved
      ? this.approveAssessment(payload)
      : this.rejectAssessment(payload);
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

  onBackClick(): void {
    this.router.navigate(["/side-navbar/approve-risk-assessment"], {});
  }

  onScoreClick(): void {
    const id = this.raSno;
    if (id) {
      this.router.navigate([
        "/side-navbar/department-score-card",
        id,
        this.riskAssessmentId,
      ]);
    }
  }

  onViewRiskDetails(): void {
    const id = this.riskAssessmentId;
    sessionStorage.setItem("selectedRiskTab", "0");
    this.router.navigate(["/side-navbar/risk-add-info", id], {
      queryParams: { type: "view" },
    });
  }

  onOpenDialogue(type: string = ""): void {
    if (this.userGroup === "Approver") {
      this.isShowDialogue = true;
      if (type === "Approve") {
        this.isApprove = true;
      }
    }
  }

  onExportClick(event: any): void {
    const exportType = event.text;
    if (exportType === "PDF") {
      // this.downloadFile(payload, 'PDF');
    } else if (exportType === "Excel") {
      this.downloadFile("Excel");
    }
  }

  getImpactClass(value: string): string {
    switch (value) {
      case "Negligible":
        return "negligible-impact";
      case "Low":
        return "low-impact";
      case "Medium":
        return "medium-impact";
      case "High":
        return "high-impact";
      case "Extreme":
        return "extreme-impact";
      default:
        return "";
    }
  }

  getKeyControlClass(value: string): string {
    switch (value) {
      case "Weak":
        return "weak-control";
      case "Medium":
        return "medium-control";
      case "Strong":
        return "strong-control";
      default:
        return "";
    }
  }

  getRiskAssessmentById(): void {
    this.isLoading = true;
    this.approveRiskSummaryService
      .getRiskAssessmentsById(this.riskAssessmentId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.riskAssessmentData = [response];
          const assessment = this.riskAssessmentData[0];
          this.raSno = assessment.sno;
          this.haveAccepted =
            !!assessment?.status && assessment?.status === "Review Accepted";
          if (
            assessment.status === "Review Accepted" ||
            assessment.status === "Review Declined" ||
            assessment.status === "Approved" ||
            assessment.status === "Rejected" ||
            assessment.status === "Submitted for Review"
          ) {
            this.currentStatus = assessment.status;
            this.haveStatus = true;
          }
          this.getRiskAllDetails();
        },
        error: (error) => {
          console.error("Failed to fetch assessments:", error);
        },
      });
  }

  getRiskAllDetails(): void {
    this.isLoading = true;
    this.approveRiskSummaryService
      .getRiskDetails(this.raSno)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.riskApproveData = response.map((item: any) => {
            const inherent = item.inherentRisks?.[0] || {};
            const residual = item.residualRisks?.[0] || {};
            const contingency = item.contigencyPlans?.[0] || {};
            return {
              ...item,
              // Inherent Risk
              impactScore: inherent.impactScore || "-",
              impact: inherent.impactLabel || "-",
              likelihoodScore: inherent.likelihoodScore || "-",
              liklihoodLabel: inherent.liklihoodLabel || "-",
              inherentRiskScore: inherent.inherentRiskScore || "-",
              inherentRiskRating: inherent.inherentRiskRating || "-",
              inherentRemarks: inherent.remarks || "-",

              // Residual Risk (Controls)
              keyControlLevel: residual.keyControlLevel || "-",
              keyControlScore: residual.keyControlScore || "-",
              keyControls: residual.keyControls || "-",
              residualRiskScore: residual.residualRiskScore || "-",
              residualRiskRating: residual.residualRiskRating || "-",
              residualRiskRemarks: residual.remarks || "-",

              // Contingency Plan
              contigencyPlan: contingency.contigencyPlan || "-",
              planOwnerName: contingency.planOwnerName || "-",
              dueDate: contingency.dueDate || "-",
              planRemarks: contingency.remarks || "-",

            };
          });
            this.departmentRiskAssessmentService.getUserName(this.userId).subscribe((name) => {
              this.userName = name;
            });
        },
        error: (error) => {
          console.error("Failed to fetch assessments:", error);
        },
      });
  }

  approveAssessment(payload: any): void {
    this.isLoading = true;
    this.approveRiskSummaryService
      .approveAssessment(this.riskAssessmentId, "AGEX RCSA", payload)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.onCloseDialogue();
          this.getRiskAssessmentById();
        }),
      )
      .subscribe({
        next: () => {
          this.ewsNotificationService.showNotification(
            "Risk assessment approved successfully.",
          );
        },
        error: (error) => {
          console.error("Failed to approve assessment:", error);
          this.ewsNotificationService.showErrorNotification(
            "Failed to approve assessment. Please try again.",
          );
        },
      });
  }

  rejectAssessment(payload: any): void {
    this.isLoading = true;
    this.approveRiskSummaryService
      .rejectAssessment(this.riskAssessmentId, payload)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.onCloseDialogue();
          this.getRiskAssessmentById();
        }),
      )
      .subscribe({
        next: () => {
          this.ewsNotificationService.showNotification(
            "Risk assessment rejected successfully.",
          );
        },
        error: (error) => {
          console.error("Failed to reject assessment:", error);
          this.ewsNotificationService.showErrorNotification(
            "Failed to reject assessment. Please try again.",
          );
        },
      });
  }

  downloadFile(fileType: "PDF" | "Excel"): void {
    this.isLoading = true;
    const approverId = "AGEX RCSA";
    // const approverId = Number(this.userId);
    const serviceCall =
      fileType === "PDF"
        ? this.approveRiskSummaryService.exportPDF(this.userName)
        : this.approveRiskSummaryService.exportExcel(this.userName, approverId);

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
