import { Component, HostListener, OnInit } from "@angular/core";
import { GridDataResult, PageChangeEvent } from "@progress/kendo-angular-grid";
import { PagerType } from "@progress/kendo-angular-pager";
import { PagerPosition } from "@progress/kendo-angular-listview";
import {
  filterBy,
  CompositeFilterDescriptor,
  SortDescriptor,
  orderBy,
} from "@progress/kendo-data-query";
import { EwsNotificationService } from "src/app/services/ews-notification.service";
import { DepartmentRiskScoreService } from "./service/department-risk-score.service";
import { finalize } from "rxjs/operators";
import { Router } from "@angular/router";
import { forkJoin } from "rxjs";

@Component({
  selector: "department-risk-score",
  templateUrl: "./department-risk-score.component.html",
  styleUrls: ["./department-risk-score.component.scss"],
})
export class DepartmentRiskScoreComponent implements OnInit {
  isLoading: boolean = false;
  skip = 0;
  pageSize = 10;
  buttonCount = 5;
  public type: PagerType = "numeric";
  public position: PagerPosition = "bottom";
  public maxGridWidth: any;
  financialYears: any[] = [];
  public departmentsOptions: any[] = [];
  isCollapsed = false;
  riskScoringHeader = [
    { fieldName: "sno", displayName: "S. No.", width: "50" },
    {
      fieldName: "DepartmentName",
      displayName: "Department Name",
      width: "110",
    },
    {
      fieldName: "mainScopeCount",
      displayName: "Main Scope Count",
      width: "100",
    },
    {
      fieldName: "highMainScopeCount",
      displayName: "High Main Scope Count",
      width: "100",
    },
    {
      fieldName: "MediumHighMainScopeCount",
      displayName: "Medium High Main Scope Count",
      width: "130",
    },
    {
      fieldName: "mediumMainScopeCount",
      displayName: "Medium Main Scope Count",
      width: "100",
    },
    {
      fieldName: "departmentFinalRatings",
      displayName: "Department Final Ratings",
      width: "100",
    },
  ];

  forcedRatingColumn = {
    fieldName: "forcedRating",
    displayName: "Forced Rating",
    width: "120",
    isDropdown: true,
  };

  forcedRatingOptions = ["High", "Medium High", "Medium", "Low"];
  public filters: CompositeFilterDescriptor | null = null;
  public sortDescriptor: SortDescriptor[] = [];
  public selectedFinancialYear: string = "";
  public selectedDepartment: string = "";
  public userGroup: string = "";
  public userName: string = "";
  public userId: string = "";
  public riskScoringData: any[] = [];
  public gridView: GridDataResult;
  info = true;
  previousNext = true;
  isForcedRating: boolean = false;
  saveEnable: boolean = false;

  constructor(
    private ewsNotificationService: EwsNotificationService,
    private departmentRiskScoreService: DepartmentRiskScoreService,
    private router: Router,
  ) {}
  ngOnInit(): void {
    const userDetails = JSON.parse(
      sessionStorage.getItem("userDetails") || "{}",
    );
    this.userName = userDetails["username"] || "";
    this.userId = userDetails["username"] || "";
    const usg = userDetails["userGroups"] || [];
    if (usg.indexOf("Audit-Maker") >= 0) this.userGroup = "Maker";
    this.getScreenSize();
    this.generateFinancialYears();
    this.getDropdownData();
    this.getRiskScoring();
  }

  @HostListener("window:resize", ["$event"])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 130 + "px";
  }

  generateFinancialYears() {
    const startYear = 2000;
    const endYear = new Date().getFullYear() + 10;
    this.financialYears = [];
    for (let year = startYear; year <= endYear; year++) {
      this.financialYears.push(year.toString());
    }
  }

  get displayRiskHeader() {
    if (this.isForcedRating) {
      return [...this.riskScoringHeader, this.forcedRatingColumn];
    }
    return this.riskScoringHeader;
  }

  toggleCollapse(event?: Event): void {
    event?.stopPropagation();
    this.isCollapsed = !this.isCollapsed;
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
    let data = this.riskScoringData;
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

  onRatingsChange(newValue: any, row: any) {
    if (row.departmentFinalRatings !== newValue) {
      // row.departmentFinalRatings = newValue;
      this.saveEnable = true;
    }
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

  getRiskScoring(): void {
    this.riskScoringData = [
      {
        sno: 1,
        DepartmentName: "Finance",
        mainScopeCount: 12,
        highMainScopeCount: 4,
        MediumHighMainScopeCount: 3,
        mediumMainScopeCount: 5,
        departmentFinalRatings: "High",
      },
      {
        sno: 2,
        DepartmentName: "Operations",
        mainScopeCount: 9,
        highMainScopeCount: 2,
        MediumHighMainScopeCount: 3,
        mediumMainScopeCount: 4,
        departmentFinalRatings: "Medium",
      },
      {
        sno: 3,
        DepartmentName: "Human Resources",
        mainScopeCount: 6,
        highMainScopeCount: 1,
        MediumHighMainScopeCount: 2,
        mediumMainScopeCount: 3,
        departmentFinalRatings: "Low",
      },
      {
        sno: 3,
        DepartmentName: "Human Resources",
        mainScopeCount: 6,
        highMainScopeCount: 1,
        MediumHighMainScopeCount: 2,
        mediumMainScopeCount: 3,
        departmentFinalRatings: "Medium High",
      },
    ];
    this.departmentsOptions = ["Finance", "Operations", "HR", "IT"];
  }

  getDropdownData(): void {
    this.isLoading = true;
    forkJoin({
      departments: this.departmentRiskScoreService.getDepartment(),
      approvers: this.departmentRiskScoreService.getApprover(),
    })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: ({ departments, approvers }) => {
          this.departmentsOptions = departments;
        },
        error: () => {
          this.ewsNotificationService.showErrorNotification(
            "Failed to load dropdown data. Please try again.",
          );
        },
      });
  }

  //   getAllRiskAssessments(): void {
  //   // this.isLoading = true;
  //   this.departmentRiskScoreService
  //     .getAllRiskAssessments()
  //     .pipe(
  //     finalize(() => {
  //       // this.isLoading = false;
  //     })
  //   ).subscribe({
  //       next: (response) => {
  //        this.riskScoringData = response;
  //       },
  //       error: (error) => {
  //         console.error('Failed to fetch assessments:', error);
  //       },
  //     });
  // }
}
