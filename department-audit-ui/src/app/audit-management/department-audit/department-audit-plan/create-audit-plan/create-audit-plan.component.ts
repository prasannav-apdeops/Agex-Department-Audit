import { Component, HostListener, OnInit } from "@angular/core";
import { EwsNotificationService } from "src/app/services/ews-notification.service";
import { ReviewRiskSummaryService } from "./service/create-audit-plan.service";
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

@Component({
  selector: "create-audit-plan",
  templateUrl: "./create-audit-plan.component.html",
  styleUrls: ["./create-audit-plan.component.scss"],
})
export class createAuditPlanComponent implements OnInit {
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
    public raSno: string = "";
    public haveStatus: boolean = false;
    public currentStatus: string = "";
    public haveSubmitted: boolean = false;
    public riskAssessmentData: any[] = [];
    public riskReviewData: any[] = [];
    public filters: CompositeFilterDescriptor | null = null;
    public sortDescriptor: SortDescriptor[] = [];
    public isShowDialogue: boolean = false;
    public isCreateApprove: boolean = false;
    public acceptReason: String = "";
    public isAccept: boolean = false;
    public riskAssessmentId: string = "";
  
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
  
    riskReviewHeader = [
      { fieldName: "sno", displayName: "S. No.", width: "80" },
      { fieldName: "riskId", displayName: "Risk ID", width: "160" },
      { fieldName: "mainScopeName", displayName: "Main Scope", width: "100" },
      { fieldName: "subScopeName", displayName: "Sub Scope", width: "100" },
      { fieldName: "riskName", displayName: "Risk Name", width: "150" },
      {
        fieldName: "riskDescription",
        displayName: "Risk Description",
        width: "200",
      },
      { fieldName: "riskCategory", displayName: "Risk Category", width: "100" },
      { fieldName: "impact", displayName: "Impact", width: "150" },
      { fieldName: "likelihood", displayName: "Likelihood", width: "150" },
      {
        fieldName: "inherentScore",
        displayName: "Inherent Risk Score",
        width: "150",
      },
      {
        fieldName: "keyControlLevel",
        displayName: "Key Control Level",
        width: "150",
      },
      {
        fieldName: "keyControlScore",
        displayName: "Key Control Score",
        width: "150",
      },
    ];
  
    constructor(
      private ewsNotificationService: EwsNotificationService,
      private reviewRiskSummaryService: ReviewRiskSummaryService,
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
      this.activatedRoute.paramMap.subscribe((params) => {
        this.riskAssessmentId = params.get("assessmentId") || "";
      });
      this.getRiskAssessmentById();
      this.userGroup = 'Checker'
    }
  
    onViewRiskDetails(): void {
      const id = this.riskAssessmentId;
      sessionStorage.setItem("selectedRiskTab", "0");
      this.router.navigate(["/side-navbar/risk-add-info", id], {
        queryParams: { type: "view" },
      });
    }
  
    onCloseDialogue() {
      this.isShowDialogue = false;
      this.isAccept = false;
      this.acceptReason = "";
    }
  
    onSubmitAccept(): void {
      const isAccepted = this.isAccept;
      const payload = isAccepted
        ? {
            acceptedById: this.userId,
            acceptedByName: this.userName,
            acceptReason: this.acceptReason,
          }
        : {
            declinedById: this.userId,
            declinedByName: this.userName,
            declineReason: this.acceptReason,
          };
  
      isAccepted
        ? this.acceptAssessment(payload)
        : this.declineAssessment(payload);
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
      this.router.navigate(["/side-navbar/review-risk-assessment"], {});
    }
  
    onScoreClick(): void {
      const id = this.raSno;
      if (id) {
        this.router.navigate(["/side-navbar/department-score-card", id]);
      }
    }
  
    onOpenDialogue(type: string = ""): void {
      if (this.userGroup === "Checker") {
        this.isShowDialogue = true;
        if (type === "Accept") {
          this.isAccept = true;
        }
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
      this.reviewRiskSummaryService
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
            this.haveSubmitted =
              !!assessment?.status &&
              assessment?.status === "Submitted for Review";
            if (
              assessment.status === "Review Accepted" ||
              assessment.status === "Review Declined" ||
              assessment.status === "Approved" ||
              assessment.status === "Rejected"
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
      this.reviewRiskSummaryService
        .getRiskDetails(this.raSno)
        .pipe(
          finalize(() => {
            this.isLoading = false;
          }),
        )
        .subscribe({
          next: (response) => {
            this.riskReviewData = response.map((item: any) => {
              const inherent = item.inherentRisks?.[0];
              const residualRisks = item.residualRisks?.[0];
              return {
                ...item,
                impact: inherent?.impactLabel ?? "-",
                likelihood: inherent?.liklihoodLabel ?? "-",
                inherentScore: inherent?.inherentRiskScore ?? "-",
                keyControlLevel: residualRisks?.keyControlLevel ?? "-",
                keyControlScore: residualRisks?.keyControlScore ?? "-",
              };
            });
          },
          error: (error) => {
            console.error("Failed to fetch assessments:", error);
          },
        });
    }
  
    acceptAssessment(payload: any): void {
      this.isLoading = true;
      this.reviewRiskSummaryService
        .acceptAssessment(this.riskAssessmentId, payload)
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
              "Risk assessment accepted successfully.",
            );
          },
          error: (error) => {
            console.error("Failed to accept assessment:", error);
            this.ewsNotificationService.showErrorNotification(
              "Failed to accept assessment. Please try again.",
            );
          },
        });
    }
  
    declineAssessment(payload: any): void {
      this.isLoading = true;
      this.reviewRiskSummaryService
        .declineAssessment(this.riskAssessmentId, payload)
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
              "Risk assessment declined successfully.",
            );
          },
          error: (error) => {
            console.error("Failed to decline assessment:", error);
            this.ewsNotificationService.showErrorNotification(
              "Failed to decline assessment. Please try again.",
            );
          },
        });
    }
  
}
