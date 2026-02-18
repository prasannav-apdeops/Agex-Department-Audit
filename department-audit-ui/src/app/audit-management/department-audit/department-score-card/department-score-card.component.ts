import { Component, HostListener, OnInit } from "@angular/core";
import { GridDataResult, PageChangeEvent } from "@progress/kendo-angular-grid";
import { PagerType } from "@progress/kendo-angular-pager";
import { PagerPosition } from "@progress/kendo-angular-listview";
import {
  filterBy,
  CompositeFilterDescriptor,
  SortDescriptor,
  orderBy,
  groupBy,
  GroupDescriptor,
  GroupResult,
} from "@progress/kendo-data-query";
import { EwsNotificationService } from "src/app/services/ews-notification.service";
import { DepartmentScoreCardService } from "./service/department-score-card.service";
import { finalize } from "rxjs/operators";
import { ActivatedRoute, Router } from "@angular/router";
import { Location } from "@angular/common";
import { RiskAddInfoService } from "../department-risk-assessment/risk-add-info/service/risk-add-info.service";

@Component({
  selector: "department-score-card",
  templateUrl: "./department-score-card.component.html",
  styleUrls: ["./department-score-card.component.scss"],
})
export class DepartmentScoreCardComponent implements OnInit {
  isLoading: boolean = false;
  selectedTabIndex = 0;
  public filters: CompositeFilterDescriptor | null = null;
  public gridView: GridDataResult;
  info = true;
  previousNext = true;
  public sortDescriptor: SortDescriptor[] = [];
  public mainScopeRatings: any[] = [];
  public savedMainScopeRatings: any[] = [];
  public subScopeRatings: any[] = [];
  public department: any = {};
  skip = 0;
  pageSize = 10;
  buttonCount = 5;
  public type: PagerType = "numeric";
  public position: PagerPosition = "bottom";
  public maxGridWidth: any;
  public subScopeMaxWidth: any;
  public raSno: Number = null;
  public riskAssessmentId: string = "";
  public riskAssessmentData: any[] = [];
  public viewMode: boolean = false;
  isForcedRating: boolean = false;
  public userGroup: string = "";
  public userName: string = "";
  public userId: string = "";
  isSubmit: boolean = false;
  forcedRatingOptions = ["High", "Medium High", "Medium", "Low"];
  gridData = [];

  constructor(
    private ewsNotificationService: EwsNotificationService,
    private departmentScoreCardService: DepartmentScoreCardService,
    private router: Router,
    private location: Location,
    private activatedRoute: ActivatedRoute,
    public riskAddInfoService: RiskAddInfoService,
  ) {}

  mainScopeHeader = [];
  forcedRatingColumn = [
    {
      fieldName: "forcedRating",
      displayName: "Forced Ratings",
      width: "100",
    },
    {
      fieldName: "remarksOverride",
      displayName: "Remarks",
      width: "100",
    },
  ];

  subScopeHeader = [
    { fieldName: "cellRef", displayName: "Cell Ref", width: "50" },
    {
      fieldName: "mainAndSubScope",
      displayName: "Main & Sub-scope",
      width: 220,
    },
    {
      displayName: "Risk Ratings",
      children: [
        { fieldName: "riskRatingHighCnt", displayName: "High", width: 100 },
        {
          fieldName: "riskRatingMediumHighCnt",
          displayName: "Medium High",
          width: 120,
        },
        { fieldName: "riskRatingMediumCnt", displayName: "Medium", width: 100 },
        { fieldName: "riskRatingLowCnt", displayName: "Low", width: 100 },
      ],
    },
  ];

  ngOnInit(): void {
    const fromRiskAddInfo = localStorage.getItem("fromRiskAddInfo");
    if (fromRiskAddInfo === "true") {
      localStorage.setItem("submitBtn", "true");
      localStorage.removeItem("fromRiskAddInfo");
    }
    const userDetails = JSON.parse(
      sessionStorage.getItem("userDetails") || "{}",
    );
    this.userName = userDetails["username"] || "";
    this.userId = userDetails["username"] || "";
    const usg = userDetails["userGroups"] || [];
    if (usg.indexOf("Audit-Maker") >= 0) this.userGroup = "Maker";
    this.getScreenSize();
    this.activatedRoute.paramMap.subscribe((params) => {
      const raSnoParam = params.get("raSno");
      this.raSno = raSnoParam ? Number(raSnoParam) : null;
      this.riskAssessmentId = params.get("riskAssessmentId") || "";
      this.getRiskAssessments();
    });
    this.getScoringCard();
    this.userGroup = "Maker";
  }

  @HostListener("window:resize", ["$event"])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 800 + "px";
    this.subScopeMaxWidth = width - 130 + "px";
  }

  onSetMainScopeHeader(): void {
    this.mainScopeHeader = [
      { fieldName: "sno", displayName: "S. No.", width: "50" },
      {
        fieldName: "mainScopeName",
        displayName: `${this.department.departmentName} Department`,
        width: "110",
      },
      {
        fieldName: "riskRating",
        displayName: "Ratings",
        width: "100",
      },
    ];
  }

  onForcedRatingToggle(value: boolean) {
    this.isForcedRating = value;
    let width = window.innerWidth;
    if (value) {
      this.maxGridWidth = width - 130 + "px";
    } else {
      this.maxGridWidth = width - 800 + "px";
    }
  }

  onRatingsChange(value: string, dataItem: any) {
    dataItem.forcedRating = value;
    dataItem.isRemarkEnabled = !!value;
    dataItem.remarksOverride = "";
    this.isSubmit = false;
  }

  onRemarksChange() {
    const rowsWithEnabledRemarks = this.mainScopeRatings.filter(
      (r) => !r.isSummaryRow && r.isRemarkEnabled,
    );
    if (rowsWithEnabledRemarks.length === 0) {
      this.isSubmit = false;
      return;
    }
    this.isSubmit = rowsWithEnabledRemarks.every(
      (r) => r.remarksOverride && r.remarksOverride.trim() !== "",
    );
  }

  cancelClick(): void {
    this.isSubmit = false;
    this.mainScopeRatings = [...this.savedMainScopeRatings];
  }

  onSubmit(): void {
    const payload = {
      department: this.department,
      mainScopes: this.mainScopeRatings
        .filter((r) => !r.isSummaryRow)
        .map((r) => {
          const finalRating = r.forcedRating ? r.forcedRating : r.riskRating;
          let finalRiskRatingVal: number;
          switch (finalRating) {
            case "High":
              finalRiskRatingVal = 1;
              break;
            case "Medium High":
              finalRiskRatingVal = 2;
              break;
            case "Medium":
              finalRiskRatingVal = 3;
              break;
            case "Low":
              finalRiskRatingVal = 4;
              break;
            default:
              finalRiskRatingVal = r.riskRatingVal;
          }
          const overrideApplied =
            !!r.forcedRating && r.forcedRating !== r.riskRating;
          return {
            sno: r.sno,
            deparmentId: r.deparmentId,
            departmentName: r.departmentName,
            mainScopeId: r.mainScopeId,
            mainScopeName: r.mainScopeName,
            riskAssessmentId: r.riskAssessmentId,
            riskAssessmentSNo: r.riskAssessmentSNo,
            riskRating: finalRating,
            riskRatingVal: finalRiskRatingVal,
            isOverride: overrideApplied ? 1 : 0,
            remarksOverride: overrideApplied ? r.remarksOverride : "",
          };
        }),
    };
    this.updateScore(payload);
  }

  loadGridData(): void {
    let data = this.mainScopeRatings;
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

  onTabSelect(event: any) {
    const index = event.index;
    this.selectedTabIndex = index;
  }

  get displayScoringCardHeader() {
    if (this.isForcedRating) {
      return [...this.mainScopeHeader, ...this.forcedRatingColumn];
    }
    return this.mainScopeHeader;
  }

  onBackClick(): void {
    // this.router.navigate(['/side-navbar/department-risk-assessment'], {});
    this.location.back();
  }

  getFinalRatingClass(value: string): string {
    switch (value) {
      case "Low":
        return "rating-low";
      case "Medium":
        return "rating-medium";
      case "Medium High":
        return "rating-medium-high";
      case "High":
        return "rating-high";
      default:
        return "";
    }
  }

  // getOverallRating(): string {
  //   const priority = this.forcedRatingOptions;
  //   const countMap: Record<string, number> = {};
  //   // Count ratings (ignore summary row if already added)
  //   this.mainScopeRatings
  //     .filter((r) => !r.isSummaryRow)
  //     .forEach((r) => {
  //       countMap[r.riskRating] = (countMap[r.riskRating] || 0) + 1;
  //     });
  //   let maxCount = 0;
  //   let winners: string[] = [];
  //   for (const rating of priority) {
  //     const count = countMap[rating] || 0;
  //     if (count > maxCount) {
  //       maxCount = count;
  //       winners = [rating];
  //     } else if (count === maxCount && count > 0) {
  //       winners.push(rating);
  //     }
  //   }
  //   return winners.length ? winners[0] : "";
  // }

  addSummaryRow() {
    // const overall = this.getOverallRating();
    const summaryRow = {
      mainScopeName: `Overall Department Rating For ${this.department.departmentName}`,
      riskRating: this.department.riskRating,
      forcedRating: "",
      remarks: "",
      isSummaryRow: true,
      isRemarkEnabled: false,
    };
    this.mainScopeRatings = [
      ...this.mainScopeRatings.filter((r) => !r.isSummaryRow),
      summaryRow,
    ];
    this.savedMainScopeRatings = [
      ...this.savedMainScopeRatings.filter((r) => !r.isSummaryRow),
      summaryRow,
    ];
  }

  getScoringCard(): void {
    this.getScoreCardDataById();
  }

  setSubScopeData(): void {
    this.gridData = [];
    const grouped = this.subScopeRatings.reduce(
      (acc, item) => {
        if (!acc[item.mainScopeName]) acc[item.mainScopeName] = [];
        acc[item.mainScopeName].push(item);
        return acc;
      },
      {} as Record<string, any[]>,
    );
    let sectionIndex = 1;
    Object.keys(grouped).forEach((mainScope) => {
      const rows = grouped[mainScope];
      const mainScopeId = rows[0]?.mainScopeId;
      // 🔷 SECTION HEADER ROW
      this.gridData.push({
        isSection: true,
        cellRef: this.toRoman(sectionIndex),
        mainAndSubScope: `${this.toRoman(sectionIndex)} - ${mainScope}`,
        overallRisk: this.calculateOverallRisk(mainScopeId),
        // overallRisk: "High",
        riskRatingHighCnt: null,
        riskRatingMediumHighCnt: null,
        riskRatingMediumCnt: null,
        riskRatingLowCnt: null,
      });
      let subIndex = 1;
      let totalHigh = 0,
        totalMedHigh = 0,
        totalMed = 0,
        totalLow = 0;
      // 🔹 DETAIL ROWS
      rows.forEach((item) => {
        this.gridData.push({
          isSection: false,
          cellRef: `${this.toRoman(sectionIndex)}.${subIndex++}`,
          mainAndSubScope: item.subScopeName,
          overallRisk: "",
          riskRatingHighCnt: item.riskRatingHighCnt,
          riskRatingMediumHighCnt: item.riskRatingMediumHighCnt,
          riskRatingMediumCnt: item.riskRatingMediumCnt,
          riskRatingLowCnt: item.riskRatingLowCnt,
        });
        totalHigh += item.riskRatingHighCnt;
        totalMedHigh += item.riskRatingMediumHighCnt;
        totalMed += item.riskRatingMediumCnt;
        totalLow += item.riskRatingLowCnt;
      });
      // 🔸 TOTAL ROW
      this.gridData.push({
        isTotal: true,
        cellRef: "",
        mainAndSubScope: "Total",
        overallRisk: "",
        riskRatingHighCnt: totalHigh,
        riskRatingMediumHighCnt: totalMedHigh,
        riskRatingMediumCnt: totalMed,
        riskRatingLowCnt: totalLow,
      });
      sectionIndex++;
    });
  }

  toRoman(num: number): string {
    const romans = [
      "I",
      "II",
      "III",
      "IV",
      "V",
      "VI",
      "VII",
      "VIII",
      "IX",
      "X",
    ];
    return romans[num - 1] || num.toString();
  }

  // calculateOverallRisk(rows: any[]): string {
  //   let high = 0,
  //     mediumHigh = 0,
  //     medium = 0,
  //     low = 0;
  //   rows.forEach((r) => {
  //     high += Number(r.riskRatingHighCnt || 0);
  //     mediumHigh += Number(r.riskRatingMediumHighCnt || 0);
  //     medium += Number(r.riskRatingMediumCnt || 0);
  //     low += Number(r.riskRatingLowCnt || 0);
  //   });
  //   const riskTotals = [
  //     { level: "High", value: high },
  //     { level: "Medium High", value: mediumHigh },
  //     { level: "Medium", value: medium },
  //     { level: "Low", value: low },
  //   ];
  //   // Find max count
  //   const maxValue = Math.max(high, mediumHigh, medium, low);
  //   // Filter risks that match max count
  //   const topRisks = riskTotals.filter((r) => r.value === maxValue);
  //   // Priority order if tie
  //   const priority = ["High", "Medium High", "Medium", "Low"];
  //   return (
  //     priority.find((level) => topRisks.some((r) => r.level === level)) || "Low"
  //   );
  // }

  calculateOverallRisk(mainScopeId: number): string {
    if (!Array.isArray(this.mainScopeRatings)) return "Low";

    const match = this.mainScopeRatings.find(
      (m: any) => m.mainScopeId === mainScopeId,
    );

    return match?.riskRating || "Low";
  }

  getScoreCardDataById(): void {
    this.isLoading = true;
    this.departmentScoreCardService
      .getScoreCard(this.raSno)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.department = response.department;
          this.onSetMainScopeHeader();
          this.mainScopeRatings = response.mainScopes.map((r) => ({
            ...r,
            isRemarkEnabled: false,
            forcedRating: r.isOverride === 1 ? r.riskRating : "",
            remarksOverride: r.isOverride === 1 ? r.remarksOverride : "",
          }));
          this.savedMainScopeRatings = response.mainScopes.map((r) => ({
            ...r,
            isRemarkEnabled: false,
            forcedRating: r.isOverride === 1 ? r.riskRating : "",
            remarksOverride: r.isOverride === 1 ? r.remarksOverride : "",
          }));
          this.addSummaryRow();
          this.subScopeRatings = response.subScopes;
          this.setSubScopeData();
          this.loadGridData();
        },
        error: (error) => {
          console.error("Failed to fetch assessments:", error);
        },
      });
  }

  updateScore(payload: any): void {
    this.isLoading = true;
    this.departmentScoreCardService
      .updateScoreCard(payload, this.raSno)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.isSubmit = false;
          this.ewsNotificationService.showNotification(
            "Force rating updated successfully.",
          );
          this.getScoreCardDataById();
        },
        error: (error) => {
          console.error("Failed to create assessment:", error);
          this.ewsNotificationService.showErrorNotification(
            "Failed to update force rating. Please try again.",
          );
        },
      });
  }

  getRiskAssessments(): void {
    this.isLoading = true;
    this.riskAddInfoService
      .getRiskAssessmentsById(this.riskAssessmentId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe({
        next: (response) => {
          this.riskAssessmentData = [response];
          this.raSno = this.riskAssessmentData[0].sno;
          if (this.riskAssessmentData[0]?.status !== "Initiated") {
            this.viewMode = true;
          }
        },
        error: (error) => {
          console.error("Failed to fetch assessments:", error);
        },
      });
  }
}
